import { Link, useNavigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import cortexImg from "../assets/cortex_img.png";
import "../App.css";

export default function LandingPage() {

    const router = useNavigate();

    const { userData, handleLogout } = useContext(AuthContext);

    const isLoggedIn = Boolean(userData?.token);

    return (
        <div className="landingPageContainer">

            <nav>
                <div className="navlist">

                    <p onClick={() => router("/sa6da")}>
                        Join as Guest
                    </p>

                    {isLoggedIn ? (
                        <>
                            <p onClick={() => router("/home")}>
                                Home
                            </p>

                            <p onClick={() => {
                                handleLogout();
                                router("/");
                            }}>
                                Logout
                            </p>
                        </>
                    ) : (
                        <>
                            <p onClick={() => router("/auth")}>
                                Register
                            </p>

                            <div onClick={() => router("/auth")} role="button">
                                <p>Login</p>
                            </div>
                        </>
                    )}

                </div>
            </nav>

            <div className="landingMainContainer">

                {/* LEFT SIDE */}
                <div>
                    <h1>
                        <span style={{ color: "#FF9839" }}>
                            Connect
                        </span>{" "}
                        with your loved ones
                    </h1>

                    <p>
                        Cover a distance by CortexSpace Video Call
                    </p>

                    {/* Get Started */}
                    <div role="button">
                        <Link to={isLoggedIn ? "/home" : "/auth"}>
                            Get Started
                        </Link>
                    </div>

                </div>

                {/* RIGHT SIDE */}
                <div>
                    <img
                        src={cortexImg}
                        alt="CortexSpace Video Call"
                    />
                </div>

            </div>

        </div>
    );
}