import Image from "next/image";
import LayoutContainer from "@/components/LayoutContainer";

const beneficios = [
  {
    image: "/images/icones/integracao.svg",
    title: "Integração",
    desc: "Para organizar o sistema de aulas para os alunos.",
  },
  {
    image: "/images/icones/produtividade.svg",
    title: "Produtividade",
    desc: "Ganhe produtividade e automatize os processos de gestão acadêmica.",
  },
  {
    image: "/images/icones/resultados.svg",
    title: "Resultados",
    desc: "Tecnologia de ponta e suporte 100% dedicado ao que você precisa.",
  },
  {
    image: "/images/icones/praticidade.svg",
    title: "Praticidade",
    desc: "A solução completa de gestão que entende os seus desafios.",
  },
];

export default function Beneficios() {
  return (
    <>
      <section className="bg-gray-100 py-20 text-gray-800">
        <LayoutContainer>
          <h2 className="text-3xl font-bold text-center mb-12">
            Por que escolher <span className="text-black">Meu Dojo</span> para{" "}
            <span className="text-red-600">gerenciar</span> minhas aulas?
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
            {beneficios.map((item, index) => (
              <div
                key={index}
                className="flex flex-col items-center text-center px-4"
              >
                <div className="w-[140px] h-[140px] relative mb-4">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    className="object-contain"
                  />
                </div>
                <h3 className="text-lg font-bold mb-1">{item.title}</h3>
                <p className="text-sm text-gray-700">{item.desc}</p>
              </div>
            ))}
          </div>
        </LayoutContainer>
      </section>
      <section className="w-full bg-black px-10 items-center justify-between gap-12 text-white">
        <LayoutContainer className="flex flex-col lg:flex-row">
          <div className="flex-1 flex justify-center ">
            <Image
              src="/meninasjudo.png"
              alt="Crianças no Judô"
              width={500}
              height={700}
              className="object-contain rounded-xl"
            />
          </div>
          <div className="pt-10 max-w-xl space-y-6">
            <h1 className="text-3xl md:text-6x1 font-bold leading-tight">
              <span>
                Facilidade para o aluno,
                <br />
              </span>
              <span>
                {" "}
                <span className="text-red-600">praticidade</span> para o
                professor.
              </span>
            </h1>
            <p className="text-white text-xl font-anek font-medium">
              O Meu Dojo se adapta às suas necessidades e não o contrário. Seja
              uma escola ou professor ou aluno, nossa plataforma online de
              gerenciamento para alunos de judô foi projetada pensando na
              flexibilidade.
              <br />
              <br />
              Com Meu Dojo, você tem os conteúdos, as ferramentas e os serviços
              de suporte necessários para projetar programas de completos de
              aulas e aprendizagem inovadores e acessíveis que beneficiem seus
              alunos e melhorem sua instituição ou organização.
              <br />
              <br />
              Ferramentas robustas de relatórios que fornecem informações sobre
              o desempenho dos alunos, a eficácia dos conteúdos e a conformidade
              com os regulamentos.
              <br />
            </p>
          </div>
          {/* <Image src="/photoquote.png" alt="bg da citação" ></Image> */}
        </LayoutContainer>
      </section>
      <section className="w-full relative">
        <Image
          src="/photoquote.png"
          alt="Depoimento de alunos"
          width={1920}
          height={800}
          className="w-full h-auto object-cover"
        />
      </section>
    </>
  );
}
