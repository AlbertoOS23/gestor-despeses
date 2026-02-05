import { useEffect, useState } from "react";
import { Link} from "react-router-dom";
import { collection, addDoc, onSnapshot, query, where, serverTimestamp} from "firebase/firestore"
import { db } from "../firebase"
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import { useAuth } from "../auth/AuthProvider";

export default function PaginaPrincipal() {
    const {user} = useAuth();
    const [projects, setProjects] = useState([]);
    const [titulo, setTitulo] = useState("");
    const [participantes, setParticipantes] = useState([""]);

    useEffect(() => {
        if (!user) return;

        const consulta = query(
            collection(db, "projects"),
            where ("duenoId", "==", user.uid)
        );

        const unsub = onSnapshot (consulta, (snap) => {
            const data = snap.docs.map((doc) => ({
                id: doc.id,
                ...doc.data()
            }));
            setProjects(data);
                })
        return () => unsub();
                
    }, [user]);

    function cambiarParticipante(index, valor) {
        const copia = [...participantes];
        copia[index] = valor;
        setParticipantes(copia);
    }

    function añadirParticipante() {
        setParticipantes([...participantes, ""])
    }

    function quitarParticipantes(index) {
        const copia = participantes.filter((_,i) => i !== index);
        setParticipantes(copia.length ? copia : [""]);
    }
    async function crearProyecto(e) {
        e.preventDefault();
        if (!titulo.trim()) return;

        const limpiarParticipantes = participantes.map((nombre) => nombre.trim()).filter((nombre) => nombre.length > 0);

        const participantesProyecto = [
            { id: user.email, name: user.email },
            ...limpiarParticipantes.map((name) => ({
                id: `p-${crypto.randomUUID()}`,
                name,
            })),
            ];

        await addDoc(collection(db, "projects"), {
            titulo,
            duenoId: user.uid,
            duenoEmail: user.email,
            participantes: participantesProyecto,
            participantsNames: participantesProyecto.map(p => p.name),
            fechaCreacion: serverTimestamp()
        });

        setTitulo("")
        setParticipantes([""])
    }

    return (
        <div>
            <h1> Proyectos de {user?.email} </h1>
            <button onClick={() => signOut(auth)}> Cerrar sesión. </button>

            <div style={{marginTop:16}}>
                <form onSubmit={crearProyecto}>
                    <h3>Nombre del Proyecto</h3>
                    <input placeholder="Nuevo Proyecto" value={titulo} onChange={(e) => setTitulo(e.target.value)}/>
                    <h3> Participantes</h3>
                    {participantes.map((participante, idx) => (
                        <div key={idx} style= {{ display: "flex", gap: 8, marginBottom: 8}}>
                            <input placeholder="Nombre Participante" value={participante} onChange={(e) => cambiarParticipante(idx, e.target.value)}/>
                            <button type="button" onClick ={() => quitarParticipantes(idx)}> X </button>
                        </div>
                    ))}
                    <button type="button" onClick={añadirParticipante}>
                        Añadir Participante
                    </button>
                    <br/>
                    <button type="submit">Crear proyecto nuevo</button>
                </form>

                <ul>
                    {projects.map((proyecto) => (
                        <li key={proyecto.id}>
                            <Link to={`/projects/${proyecto.id}`}>
                            {proyecto.titulo}
                            </Link>
                            </li>
                    ))}
                </ul>

                {projects.length === 0 && <p>Aún no has creado ningún proyecto.</p>}
            </div>
        </div>
    )
}