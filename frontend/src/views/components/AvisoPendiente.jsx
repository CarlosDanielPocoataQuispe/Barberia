//req 4 texto simple "pondra despues" para lo que se completa mas adelante
export default function AvisoPendiente({ texto = "Pondrá después" }) {
  return <small> ({texto})</small>;
}
