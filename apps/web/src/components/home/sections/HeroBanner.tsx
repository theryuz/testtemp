import LayoutContainer from "@/components/LayoutContainer";
import Image from "next/image";

export default function HeroBanner() {
  return (
    <section className="w-full bg-red-600 py-0 px-10 flex flex-col lg:flex-row items-center justify-between gap-12 text-white">
      <LayoutContainer className=" flex items-center justify-between ">
        <div className="flex-1 max-w-xl space-y-6">
          {/* <Image src="/logo.png" alt="Aluno de Judô" width={200} height={200} /> */}
          <h1 className="text-5xl md:text-6xl font-bold leading-tight">
            <span className="block font-anek font-medium">A primeira</span>
            <span className="block font-anek text-black font-extrabold">
              plataforma online,
            </span>
            <span className=" block font-anek font-medium">
              de gerenciamento para alunos de judô.
            </span>
            {/* <p className="font-anek hidden"></p> */}
          </h1>
          <p className="text-2xl font-anek text-black/80 m-10">
            Gerencie aulas de judô com <strong>Meu Dojo</strong>, <br />
            um sistema de gerenciamento online completo.
          </p>
        </div>

        <div className="hidden md:block relative w-[600px] h-[700px] ">
          <Image
            src="/capa.png"
            alt="Aluno de Judô"
            fill
            style={{ objectFit: "cover" }}
            className="rounded-xl"
          />
        </div>
      </LayoutContainer>
    </section>
  );
}
