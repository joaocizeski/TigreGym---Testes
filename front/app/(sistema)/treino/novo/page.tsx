import Link from "next/link";
import TreinoForm from "../components/TreinoForm";

export default function NovoTreino() {
  return (
    <div className="min-h-screen bg-[#070707] px-6 py-10 text-white md:px-10">
      <div className="mx-auto max-w-6xl">
        <Link href="/treino" className="text-sm text-zinc-400 hover:text-yellow-400">← Voltar para treinos</Link>
        <div className="my-8">
          <p className="mb-2 text-sm font-bold tracking-[3px] text-[#F5C518]">TIGREGYM</p>
          <h1 className="text-4xl font-black">Novo treino</h1>
          <p className="mt-3 text-zinc-400">Monte a ficha escolhendo exercicios do catalogo.</p>
        </div>
        <TreinoForm />
      </div>
    </div>
  );
}
