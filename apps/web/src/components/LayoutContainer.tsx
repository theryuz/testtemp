// LayoutConteiner é uma interface para que o front-end não acompanhe o tamanho de telas widescreen, nelas o site e imagens esticavam muito
// Ela deve ser usava envolvendo os elementos internos para que não haja distorções.
// O que precisar esticar, declarar na className tag externa a <LayoutContainer> (provavelmente w-full já estica o bg)
import React from "react";

interface LayoutContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

const LayoutContainer: React.FC<LayoutContainerProps> = ({
  children,
  className = "",
  ...rest
}) => {
  return (
    <div
      className={`w-full px-6 lg:px-12 2xl:max-w-[1720px] 2xl:mx-auto ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
};

export default LayoutContainer;
