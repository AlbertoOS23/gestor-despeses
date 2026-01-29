import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import { useAuth } from "../auth/AuthProvider";

export default function PaginaPrincipal() {
    const {user} = useAuth();

    return (
        <div>
            <h1> ¡Bienvenido {user?.email}!</h1>
            <button onClick={() => signOut(auth)}> Cerrar sesión. </button>

            <p style={{marginTop:16}}>
        

            </p>
        </div>
    )
}