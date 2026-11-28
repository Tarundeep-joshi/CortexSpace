import { Link, useNavigate } from "react-router-dom";
import cortexImg from "../assets/cortex_img.png";
import "../App.css";
export default function LandingPage() {

    const router = useNavigate();

    return (
        <div className="landingPageContainer">

            <nav>
                <div className="navHeader">
                    <h2>Video Call</h2>
                </div>

                <div className="navlist">

                    <p onClick={() => {
                      router("/sa6da")
                    }}>Join as Guest</p>

                    <p onClick = {() => {
                        router("/auth")
                    }}>Register</p>

                    <div onClick={() => {
                        router("/auth")
                    }} role="button">
                        <p>Login</p>
                    </div>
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

                    {/* Get Started - separate div */}
                    <div role="button">
                        <Link to="/auth">Get Started</Link>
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