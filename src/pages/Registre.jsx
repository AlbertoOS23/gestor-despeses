import { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";
import { Link, useNavigate } from "react-router-dom";

export default function Registre() {
    const [email, setEmail] = useState("");
    const [pass, setPass] = useState("");
    const [err, setErr] = useState("");
    const [loading, setLoading] = useState(false);
    const nav = useNavigate();

    async function handleSubmit(e) {
        e.preventDefault();
        setErr("");
        setLoading(true);
        try {
            await createUserWithEmailAndPassword(auth, email, pass);
            nav("/");
        } catch (e) {
            setErr (e.code + "-" + e.message)
        } finally {
            setLoading(false);
        }
    }

    return (
    <div style={{ maxWidth: 360 }}>
        <h1> Registro </h1>

        <form onSubmit={handleSubmit}>
          <label>Email</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} required type="email"/>
          <br/>
          <label>Contraseña</label>
          <input value={pass} onChange={(e) => setPass(e.target.value)} required type="password" minLength={6} />
            <br/>
          <button disabled={loading}>
          {loading ? "Creando usuario..." : "Crear cuenta"}
          </button>
        </form>

        {err && <p style={{ color: "red" }}>{err}</p>}

        <p> ¿Ya tienes una cuenta? <Link to="/login"> Haz login </Link> </p>
    </div> 
);
}