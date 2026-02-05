import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";
import { Link, useNavigate} from "react-router-dom";

export default function Login() {
    const [email, setEmail]= useState("");
    const [pass, setPass]= useState("");
    const [err, setErr]= useState("");
    const [loading, setLoading]= useState(false);
    const nav = useNavigate();

    async function handleSubmit(e) {
        e.preventDefault();
        setErr("");
        setLoading(true);
        try {
            await signInWithEmailAndPassword(auth, email, pass);
            nav("/");
        } catch (e) {
            setErr("Email o contraseña incorrectos.")
        } finally {
            setLoading(false)
        }
    }


return (
    <div style={{ maxWidth: 360}} >
        <h1> Login </h1>
        <form onSubmit={handleSubmit}>
            <label>Email</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} required type="email"/>
            <label>Contraseña</label>
            <input value={pass} onChange={(e) => setPass(e.target.value)} required type="password"/>
            <button disabled={loading}>
                {loading ? "Logueando..." : "Logear"}
            </button>
        </form>

        {err && <p style={{ color:"red" }}>{err}</p>}
        <p> ¿No tienes cuenta? <Link to="/registre"> Regístrate </Link></p>
    </div>
);
}