import { useParams } from "react-router-dom";
import { collection, addDoc, onSnapshot, serverTimestamp, deleteDoc, doc, getDoc, updateDoc} from "firebase/firestore";
import {useAuth} from "../auth/AuthProvider";
import { useEffect, useState } from "react";
import {db} from "../firebase";

export default function DetalleProyecto() {
    const { id } = useParams();
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const [gastos, setGastos] = useState([]);
    const [cantidad, setCantidad] = useState("");
    const [concepto, setConcepto] = useState("");
    const [pagadoPor, setPagadoPor] = useState("");
    const [dividirEntre, setDividirEntre] = useState([]);
    const [editarGastoID, setEditarGastoID] = useState(null);
    const [editarParticipanteID, setEditarParticipanteID] = useState(null);
    const [editarParticipanteNombre, setEditarParticipanteNombre] = useState("");
    const [participanteError, setParticipanteError] = useState("");
    const [nuevoParticipante, setNuevoParticipante] = useState("");
    const [resumen, setResumen] = useState({});
    const [totalProyecto, setTotalProyecto] = useState(0);



    useEffect(() => {
        async function cargarProyecto() {
            const proyecto = doc(db, "projects", id);
            const snap = await getDoc(proyecto);

            if (snap.exists()) {
            const data = snap.data();
            setProject({ id: snap.id, ...data });
            const participantes = data.participantes || [];
            const participantesNombres = participantes.map((p) => p.name);

            const defaultPagado = participantesNombres[0] || "";

            setPagadoPor(defaultPagado);
            setDividirEntre(participantesNombres);
                        }
            setLoading(false);
        }
        cargarProyecto();
    }, [id, user]);

    useEffect(() => {
        if (!id) return;

        const ref = collection(db, "projects", id, "gastos");

        const unsub = onSnapshot(ref, (snap) => {
            const datos = snap.docs.map((d) => ({
                id: d.id, ...d.data(),
            }));
            setGastos(datos)
        });
        return() => unsub();
    }, [id]);

    useEffect(() => {
        if (!project) return;

        const balance= {};

        project.participantes.forEach((p) => {
            balance[p.name] = 0;
        })

    let total = 0;

    gastos.forEach((g) => {
        total += g.cantidad;
        
        const parteAPagar = g.cantidad / g.dividirEntre.length;

        g.dividirEntre.forEach((pagador) =>{
            balance[pagador] -= parteAPagar;
        })

        balance[g.pagadoPor] += g.cantidad;
    })

    setResumen(balance);
    setTotalProyecto(total);
}, [gastos, project]);

    async function añadirParticipante() {
        const nombre = nuevoParticipante.trim();

        if(!nombre) {
            setParticipanteError("Escriba un nombre para el participante.");
            return
        }
        const participanteNuevo = {
            id: `p-${crypto.randomUUID()}`,
            name: nombre,
        };

        const nuevosParticipantes = [... project.participantes, participanteNuevo];

        await updateDoc(doc(db, "projects", id), {
            participantes: nuevosParticipantes
            
        });

        setProject({...project, participantes:nuevosParticipantes});
        setNuevoParticipante("");
        setParticipanteError("");
    }

    function editarParticipante(p) {
        setParticipanteError("");
        setEditarParticipanteID(p.id);
        setEditarParticipanteNombre(p.name);
    }
    function editar(gasto) {
        setEditarGastoID(gasto.id);
        setConcepto(gasto.concepto)
        setCantidad(String(gasto.cantidad));
        setPagadoPor(gasto.pagadoPor);
        setDividirEntre(gasto.dividirEntre);
    }

    async function eliminarParticipante(participanteNombre) {
        setParticipanteError("");
        if (participanteNombre === project.duenoEmail) {
            setParticipanteError("No se puede eliminar al dueno del proyecto.")
            return
        }

        const asignado = gastos.some((g) => g.pagadoPor === participanteNombre || g.dividirEntre.includes(participanteNombre));

        if (asignado) {
            setParticipanteError("No puedes elininar un participante con algún gasto asignado")
            return
        }

        const participantesActualizados = project.participantes.filter((p) => p.name !== participanteNombre);

        setProject({...project, participantes: participantesActualizados})
    }
    async function guardarParticipante(participanteID) {
        const nuevoNombre = editarParticipanteNombre.trim();
        if (!nuevoNombre) {
            setParticipanteError("El nombre no puede estar vacío");
            return;
        }

        const nuevosParticipantes = project.participantes.map((p) =>
        p.id === participanteID ? {...p, name:nuevoNombre } : p);
        
        await updateDoc(doc(db, "projects", id), {
            participantes: nuevosParticipantes,
        });
        
        setEditarParticipanteID(null);
        setEditarParticipanteNombre("");
        setParticipanteError("");
        setProject({...project, participantes: nuevosParticipantes})
    }

    async function borrarGasto(gastoID) {
        await deleteDoc(doc(db, "projects", id, "gastos", gastoID));
    }
    async function crearGasto(e) {
        e.preventDefault();

        const numero = Number(cantidad);
        if (!concepto.trim()) return;
        if (!Number.isFinite(numero) || numero <= 0) return;
        if (!pagadoPor) return;
        if (!dividirEntre.length) return;
        if (editarGastoID) {
            await updateDoc(doc(db, "projects", id, "gastos", editarGastoID), {
                concepto: concepto.trim(),
                cantidad: numero,
                pagadoPor,
                dividirEntre
            });
            setEditarGastoID(null);
        } else {

            await addDoc(collection(db, "projects", id, "gastos"), {
                concepto: concepto.trim(),
                cantidad: numero,
                pagadoPor,
                dividirEntre,
                createdAt: serverTimestamp(),
            });
        }
            setConcepto("");
            setCantidad("");
    }

    if (loading) return <p>Cargando proyecto...</p>;
    if (!project) return <p>Proyecto no encontrado</p>;

    return (
      <div>
        <h1>{project.titulo}</h1>
        <p>dueno: {project.duenoEmail}</p>

        <h3>Participantes</h3>
        <div style={{marginBottom: 12}}>
        <input placeholder="Nuevo Participante" value={nuevoParticipante} onChange={(e) => setNuevoParticipante(e.target.value)}/><br/>
        <button type="button" onClick={añadirParticipante} style={{marginLeft: 8}}> Añadir </button>
        </div>

        <ul>
            {project.participantes.map((p) => (
            <li key={p.id} style={{marginBottom: 8}}>
                {editarParticipanteID === p.id ? (<>
                <input value={editarParticipanteNombre} onChange={(e) => setEditarParticipanteNombre(e.target.value)}/>
                <br/>
                <button type="button" onClick={() => guardarParticipante(p.id)}>
                    Guardar participante
                </button>
                </>) : (
                    <>
                    {p.name}
                    <br/>
                    <button type="button" onClick={() =>editarParticipante(p)}>
                        Editar
                    </button> <br/>
                    <button type="button" onClick={() =>eliminarParticipante(p.name)}>
                        Eliminar
                    </button>
                    </>
                )}
            </li>
            ))}
        </ul>

        {participanteError && <p style={{color: "red "}}>{participanteError}</p>}

        <h2> Gastos </h2>

        <form onSubmit={crearGasto} style={{ marginBottom: 16 }}>
          <div>
            <label> Concepto </label> <br />
            <input
              value={concepto}
              onChange={(e) => setConcepto(e.target.value)}
              placeholder="Ej: Merienda"
            />
          </div>

          <div>
            <label> Cantidad de € </label> <br />
            <input
              value={cantidad}
              onChange={(e) => setCantidad(e.target.value)}
              placeholder="Ej: 1,50€"
              type="number"
              step="0.01"
              min="0"
            />
          </div>

          <div>
            <label> Pagado por</label>
                <select value={pagadoPor} onChange={(e) => setPagadoPor(e.target.value)}>
                {project.participantes.map((p) => (
                    <option key={p.id} value={p.name}>
                    {p.name}
                    </option>
                ))}
                </select>
          </div>

          <div style={{ marginTop: 8 }}>
            <label> Dividir entre</label>
                {project.participantes.map((p) => (
                <div key={p.id}>
                    <label>
                    <input
                        type="checkbox"
                        checked={dividirEntre.includes(p.name)}
                        onChange={(e) => {
                        if (e.target.checked) {
                            setDividirEntre([...dividirEntre, p.name]);
                        } else {
                            setDividirEntre(dividirEntre.filter((x) => x !== p.name));
                        }
                        }}
                    />
                    {p.name}
                    </label>
                </div>
                ))}
          </div>
          <button type="submit" style={{ marginTop: 8 }}>
            {editarGastoID ? "Guardar Cambios" : "Añadir Gasto"}
          </button>
        </form>
        <ul>
          {gastos.map((gasto) => (
            <li key={gasto.id}>
              {gasto.concepto} - {gasto.cantidad} € (pagado por {gasto.pagadoPor}) 
              <br/>
              <button type="button" onClick={() => editar(gasto)}>Editar este gasto</button>
              <br/>
              <button type="button" onClick={() => borrarGasto(gasto.id)}>
                Eliminar este gasto
              </button>
            </li>
          ))}
        </ul>
        {gastos.length === 0 && <p> Todavía no hay gastos.</p>}

        <div>
            <h2>Resumen del proyecto</h2>

                <p>
                <strong>Total gastado:</strong> {totalProyecto.toFixed(2)} €
                </p>

                <ul>
                {project.participantes.map((p) => {
                    const saldo = resumen[p.name] ?? 0;

                    return (
                    <li key={p.id}>
                        {p.name}:{" "}
                        {saldo > 0 && <span style={{ color: "green" }}>recibe {saldo.toFixed(2)} €</span>}
                        {saldo < 0 && <span style={{ color: "red" }}>debe {Math.abs(saldo).toFixed(2)} €</span>}
                        {saldo === 0 && <span>saldo equilibrado</span>}
                    </li>
                    );
                })}
                </ul>
        </div>
      </div>
        
    );
}