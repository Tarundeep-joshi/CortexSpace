import React, { useEffect, useRef, useState, useContext } from 'react';
import TextField from '@mui/material/TextField';
import { AuthContext } from '../context/AuthContext';
import Button from '@mui/material/Button';
import { io } from "socket.io-client";
import VideocamIcon from '@mui/icons-material/Videocam';
import VideocamOffIcon from '@mui/icons-material/VideocamOff';
import CallEndIcon from '@mui/icons-material/CallEnd';
import MicIcon from '@mui/icons-material/Mic';
import MicOffIcon from '@mui/icons-material/MicOff';
import ScreenShareIcon from '@mui/icons-material/ScreenShare';
import StopScreenShareIcon from '@mui/icons-material/StopScreenShare';
import ChatIcon from '@mui/icons-material/Chat';
import server from '../environment';

import styles from "../styles/VideoComponent.module.css";
import IconButton from '@mui/material/IconButton';
import Badge from '@mui/material/Badge';

const server_url = server;


const connections = {};

const peerConfigConnections = {
    "iceServers": [
        { "urls": "stun:stun.l.google.com:19302" }
    ]
}

export default function VideoMeetComponenct() {
    const { addToUserHistory } = useContext(AuthContext);

     
        let socketRef = useRef();
        let socketIdRef = useRef();

        let localVideoRef = useRef();

        let [videoAvailable, setVideoAvailable] = useState(true);

        let [audioAvailable, setAudioAvailable] = useState(true);

        let [video, setVideo] = useState();

        let [audio, setAudio] = useState();

        let [screen, setScreen] = useState();

        let [showModal, setModal] = useState(true);

        let [screenAvailable, setScreenAvailable] = useState();

        let [messages, setMessages] = useState([])

        let [message, setMessage] = useState("");

       let [newMessages, setNewMessages] = useState(0);

        let [askForUsername, setAskForUsername] = useState(true);

        let [userName, setUsername] = useState("")

        const videoRef = useRef([])

        let [videos, setVideos] = useState([])

        const remoteVideoRefs = useRef({});

        //todo
        // if(isChrome() === false) {

        // }

        const getPermissions = async () => {
            try{
                const videoPermission = await navigator.mediaDevices.getUserMedia({video:true})

                if(videoPermission) {
                    setVideoAvailable(true);
                }
                else{
                    setVideoAvailable(false);
                }

         const audioPermission = await navigator.mediaDevices.getUserMedia({audio:true})

                if(audioPermission) {
                    setAudioAvailable(true);
                }
                else{
                    setAudioAvailable(false);
                }

                if(navigator.mediaDevices.getDisplayMedia) {
                    setScreenAvailable(true);
                }
                else{
                    setScreenAvailable(false);
                }

                if ( videoAvailable || audioAvailable ) {
                    const userMediaStream = await navigator.mediaDevices.getUserMedia({video: videoAvailable, audio: audioAvailable});

             if(userMediaStream) {
                window.localStream = userMediaStream;
                if(localVideoRef.current) {
                    localVideoRef.current.srcObject = userMediaStream; 
                }
                  }

                }

            }
            catch (err){
                 console.log("Permisssion Error:", err)
            }
        }

        useEffect(() => {getPermissions();}, []);

        let getUserMediaSuccess = (stream) => {
            try{
                
            window.localStream.getTracks().forEach(track => track.stop())
            } catch(e) {console.log(e)}

            window.localStream = stream;
            localVideoRef.current.srcObject = stream;

            for(let id in connections){
                if(id === socketIdRef.current) continue;

                connections[id].addStream(window.localStream)

                connections[id].createOffer().then((description) => {
                    connections[id].setLocalDescription(description)
                    .then(() => {
                        socketIdRef.current.emit("signal", id, JSON.stringify({"sdp": connections[id].localDescription}))
                    })
                    .catch(e => console.log(e))
                })
            }

            stream.getTracks().forEach(track => track.onended = () => {
                setVideo(false);
                setAudio(false);

                try{
                    let tracks = localVideoRef.current.srcObject.getTracks()
                    tracks.forEach(track => track.stop())
                }catch (e) {console.log(e)}

                    
                let blackSilence = (...args) => new MediaStream([black(...args), silence()]);
                 window.localStream = blackSilence();
                localVideoRef.current.srcObject = window.localStream;

                    for (let id in connections) {
                        connections[id].addStream(window.localStream)
                        connections[id].createOffer().then((description) => {
                            connections[id].setLocalDescription(description)
                            .then(()=>{
                                socketRef.current.emit("signal", id, JSON.stringify({ "sdp": connections[id].localDescription}))
                            }).catch(e => console.log(e));
                        })
                    }

            })

        }

        let silence = () => {
            let ctx = new AudioContext()
            let oscillator = ctx.createOscillator()

            let dst = oscillator.connect(ctx.createMediaStreamDestination);

            oscillator.start();
            ctx.resume()
            return Object.assign(dst.stream.getAudioTracks()[0], { enabled: false })

        }

        let black = ({width = 640, height = 480} = {}) => {
                let canvas = Object.assign(document.createElement("canvas"), {width, height});

                canvas.getContext('2d').fillRect(0, 0, width, height);
                let stream = canvas.captureStream();
                return Object.assign(stream.getVideoTracks()[0], { enabled: false })
        }

     let getUserMedia = () => {
    if((video && videoAvailable) || (audio && audioAvailable)){
        navigator.mediaDevices.getUserMedia({
            video: video,
            audio: audio
        })
        .then((stream) => {
            getUserMediaSuccess(stream);
        })
        .catch((err) => {
            console.log("Media Error:", err);
        });
    } else {
        try{
            let tracks = localVideoRef.current.srcObject.getTracks();
            tracks.forEach(track => track.stop());
        } catch {

        }
    }
}
 
        useEffect( () => {
            if( video === undefined && audio === undefined ) {
                getUserMedia(); 
            }
        }, [audio, video] )

        //todo addmessage
    const addMessage = (data, sender, socketIdSender) => {
    setMessages((prevMessages) => [
        ...prevMessages,
        {
            sender: sender,
            data: data,
            socketId: socketIdSender
        }
    ]);


    if (socketIdSender !== socketIdRef.current) {
        setNewMessages((prev) => prev + 1);
    }
};

const sendMessage = () => {
    if (!message.trim()) return;

    socketRef.current.emit("chat-message", message, userName);

    setMessage("");
};

const openChat = () => {
    setModal(!showModal);
    setNewMessages(0);
};

        let gotMessageFromServer = (fromId, message) => {
           var signal = JSON.parse(message)

           if(fromId !== socketIdRef.current) {
            if(signal.sdp){
                connections[fromId].setRemoteDescription(new RTCSessionDescription(signal.sdp)).then(() => {
                    if (signal.sdp.type === "offer") {

                        connections[fromId].createAnswer().then((description) => {
                            connections[fromId].setLocalDescription(description).then(() =>{
                          socketRef.current.emit("signal", fromId, JSON.stringify({"sdp": connections[fromId].localDescription}))
                            }).catch(e => console.log(e) )
                        }).catch(e => console.log(e))
                    }
                }).catch(e => console.log(e))
            }
            
            if(signal.ice) {
                connections[fromId].addIceCandidate(new RTCIceCandidate(signal.ice)).catch(e => console.log(e));
            }

           }
}

        let connectToSocketServer = () =>{

            socketRef.current = io.connect(server_url, {secure: false});

            socketRef.current.on('signal', gotMessageFromServer);

            // Handle when another participant leaves the meeting
socketRef.current.on("user-left", (id) => {

    console.log("User left:", id);

    // Close the departed user's peer connection
    if (connections[id]) {
        connections[id].close();
        delete connections[id];
    }

    // Remove departed user's video
    setVideos((prevVideos) => {
        const updatedVideos = prevVideos.filter(
            (video) => video.socketId !== id
        );

        videoRef.current = updatedVideos;

        return updatedVideos;
    });

});
 
            socketRef.current.on("connect", () => {

                socketRef.current.emit("join-call", window.location.href)

                socketIdRef.current = socketRef.current.id
 
                socketRef.current.on("chat-message", addMessage);

               
                socketRef.current.on("user-joined", (id, clients) => {
                    clients.forEach((socketListId)=> { 

                        connections[socketListId] = new RTCPeerConnection(peerConfigConnections)

                        connections[socketListId].onicecandidate = (event) => {
                            if (event.candidate != null) {
                                socketRef.current.emit("signal", socketListId, JSON.stringify({'ice': event.candidate}))
                            }
                        }

                   connections[socketListId].onaddstream = (event) => {

                        
                          let videoExists = videoRef.current.find(video => video.socketId === socketListId);

                            if(videoExists) {
                                setVideos(videos => {
                                    const updateVideos = videos.map(video => {
                                        return video.socketId === socketListId ? { ...video, stream: event.stream } : video
                                    });
                                    videoRef.current = updateVideos;
                                    return updateVideos;
                                })
                            } else {

                                let newVideo = {
                                    socketId: socketListId,
                                    stream: event.stream,
                                    autoPlay: true,
                                    playsinline: true
                                }

                                setVideos(videos => {
                                    const updatedVideos = [...videos, newVideo];
                                    videoRef.current = updatedVideos;
                                    return updatedVideos;
                                })

                            }

                         }

                         if (window.localStream !== undefined && window.localStream !== null ) {
                            connections[socketListId].addStream(window.localStream); 
                         } else {
                         
                            let blackSilence = (...args) => new MediaStream([black(...args), silence()]);
                                window.localStream = blackSilence();
                                connections[socketListId].addStream(window.localStream);  
                         }

                    });

                            if (id === socketIdRef.current) {
                                for (let id2 in connections) {
                                    if (id2 === socketIdRef.current) continue

                                    try {
                                        connections[id2].addStream(window.localStream)
                                    } catch (e) {}

                                    connections[id2].createOffer().then((description) => {
                                        connections[id2].setLocalDescription(description)
                                        .then(()=>{
                                            socketRef.current.emit("signal", id2, JSON.stringify({"sdp":connections[id2].localDescription}))
                                        })
                                        .catch(e => console.log(e))
                                    })

                                }
                            }

                });

            });
        }

        let getMedia = () => {
            setVideo(videoAvailable);
            setAudio(audioAvailable);
            connectToSocketServer();
        }

let connect = () => {
    setAskForUsername(false);

    const meetingCode = window.location.pathname.substring(1);

    addToUserHistory(meetingCode)
        .then((res) => {
            console.log("Meeting history saved:", res.data); 
        })
        .catch((err) => {
            console.log("History save error:", err);
        });

    getMedia();
};

let handleVideo = () => {
    setVideo(!video);

    if (window.localStream) {
        window.localStream.getVideoTracks().forEach((track) => {
            track.enabled = !video;
        });
    }
}

let handleAudio = () => {
    setAudio(!audio);

    if (window.localStream) {
        window.localStream.getAudioTracks().forEach((track) => {
            track.enabled = !audio;
        });
    }
}   

useEffect(() => {
    if (screen === true) {
        getDisplayMedia();
    }
}, [screen]);

let getDisplayMediaSuccess = (stream) => {
    try{
        window.localStream.getTracks().forEach(track => track.stop())
    } catch (e) {console.log(e)}

    window.localStream = stream;
    localVideoRef.current.srcObject = stream;

    for (let id in connections) {
        if (id === socketIdRef.current) continue;

        connections[id].addStream(window.localStream)
       connections[id].createOffer().then((description) => {
            connections[id].setLocalDescription(description)
            .then(()=>{
                socketRef.current.emit("signal", id, JSON.stringify({"sdp": connections[id].localDescription}))
            })
            .catch(e => console.log(e))
    })

    }

        stream.getTracks().forEach(track => track.onended = () => {
                setScreen(false);
                try{
                    let tracks = localVideoRef.current.srcObject.getTracks()
                    tracks.forEach(track => track.stop())
                }catch (e) {console.log(e)}

                    
                let blackSilence = (...args) => new MediaStream([black(...args), silence()]);
                 window.localStream = blackSilence();
                localVideoRef.current.srcObject = window.localStream;

                     getUserMedia();
            })

        
}

let getDisplayMedia = () => {
    if(screen) {
        if(navigator.mediaDevices.getDisplayMedia) {
            navigator.mediaDevices.getDisplayMedia({video:true, audio:true})
            .then(getDisplayMediaSuccess)
            .then((stream) => {})
            .catch((e)=>console.log(e))
        }
    }
}

let handleScreen = () => {
    setScreen(!screen);
};

useEffect(() => {
    if (!askForUsername && localVideoRef.current && window.localStream) {
        localVideoRef.current.srcObject = window.localStream;
    }
}, [askForUsername]);

 const getRemoteVideoRef = (socketId) => {
    if (!remoteVideoRefs.current[socketId]) {
        remoteVideoRefs.current[socketId] = (element) => {
            if (element) {
                const currentVideo = videoRef.current.find(
                    v => v.socketId === socketId
                );

                if (currentVideo?.stream && element.srcObject !== currentVideo.stream) {
                    element.srcObject = currentVideo.stream;
                }
            }
        };
    }

    return remoteVideoRefs.current[socketId];
};

const endCall = () => {
    // Stop camera, microphone and screen sharing
    if (window.localStream) {
        window.localStream.getTracks().forEach(track => track.stop());
        window.localStream = null;
    }

    // Close peer connections
    for (let id in connections) {
        connections[id].close();
        delete connections[id];
    }

    // Disconnect socket
    if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
    }

    // Clear local video
    if (localVideoRef.current) {
        localVideoRef.current.srcObject = null;
    }

    setVideos([]);
    setMessages([]);
    setScreen(false);
    setVideo(false);
    setAudio(false);

    window.location.href = "/";
};

return (
    <>
       {askForUsername === true ? (

    <>
        <div>
            <h2>Enter into lobby</h2>

            <TextField id="outlined-basic" label="Username" value={userName} onChange={e => setUsername(e.target.value)} variant="outlined" />

            <Button variant="contained" onClick={connect} > Connect </Button>
        </div>

        <div>
            <video ref={localVideoRef} autoPlay muted></video>

                {videos.map((video) => (
                    
                    <div key={video.socketId}>
                            <h2>{video.socketId}</h2>
                </div>

                ))}

        </div>
        
    </>

            ) : (
    <>
       <div className={styles.meetVideoContainer}>


        {showModal && (
    <div className={styles.chatRoom}>
        <div className={styles.chatContainer}>

            <div className={styles.chatHeader}>
                <h2>Meeting Chat</h2>
                <span>{videos.length + 1} participants</span>
            </div>

            <div className={styles.chattingDisplay}>
                {messages.length === 0 ? (
                    <div className={styles.emptyChat}>
                        No messages yet
                        <p>Send a message to start chatting</p>
                    </div>
                ) : (
                    messages.map((item, index) => {
                        const isMine = item.socketId === socketIdRef.current;

                        return (
                            <div
                                key={index}
                                className={`${styles.messageWrapper} ${
                                    isMine ? styles.myMessage : styles.otherMessage
                                }`}
                            >
                                <div className={styles.message}>
                                    <span className={styles.messageSender}>
                                        {isMine ? "You" : item.sender}
                                    </span>

                                    <p>{item.data}</p>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            <div className={styles.chattingArea}>
                <TextField
                    label="Type a message..."
                    variant="outlined"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            sendMessage();
                        }
                    }}
                    fullWidth
                />

                <Button
                    variant="contained"
                    onClick={sendMessage}
                    disabled={!message.trim()}
                >
                    Send
                </Button>
            </div>

        </div>
    </div>
)} 
       

            <div className={styles.buttonContainers}>
                <IconButton onClick={handleVideo} style={{ color: "white"}}>
                    {(video === true) ? <VideocamIcon /> : <VideocamOffIcon/> }
                </IconButton>

                <IconButton
                onClick={endCall}
                style={{ color: "red" }}
                 >
                <CallEndIcon />
                </IconButton>

                <IconButton onClick={handleAudio} style={{ color: "white"}}>
                  {audio === true ? <MicIcon /> : <MicOffIcon />}
                </IconButton>

                {screenAvailable === true ?
               <IconButton onClick={handleScreen} style={{ color: "white"}}>
                {screen === true ? <ScreenShareIcon /> :<StopScreenShareIcon /> }
               </IconButton> : <></> }

              <Badge badgeContent={newMessages} max={999} color='secondary' >
                  <IconButton onClick={openChat} style={{ color: "white"}}>
                 <ChatIcon />
                </IconButton>
              </Badge>

            </div>

                    <div>

            <video className= {styles.meetUserVideo} ref={localVideoRef} autoPlay muted> </video>
                    
                   <div className={styles.conferenceView}>
          {videos.map((video) => (
                <div key={video.socketId}>
                    
                   <video

                    data-socket={video.socketId}
                 ref={getRemoteVideoRef(video.socketId)}
                    autoPlay
                        >

                    </video>

                </div>
            ))}
            </div>
            </div>
        </div>
    </>
)}
    </>
);
}