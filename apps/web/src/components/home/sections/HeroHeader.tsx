import {
  FaFacebook,
  FaInstagram,
  FaYoutube,
  FaLinkedin,
  FaWhatsapp,
} from "react-icons/fa";
import LayoutContainer from "@/components/LayoutContainer";

export default function HeroHeader() {
  const socialIcons = [
    { icon: <FaFacebook size={20} />, link: "https://facebook.com" },
    { icon: <FaLinkedin size={20} />, link: "https://wa.me/13987542656" },
    { icon: <FaYoutube size={20} />, link: "https://youtube.com" },
    { icon: <FaInstagram size={20} />, link: "https://instagram.com" },
  ];

  return (
    <header className="w-full bg-red-700 text-white py-1 px-2 flex items-center justify-between">
      <LayoutContainer className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {socialIcons.map((item, i) => (
            <a
              key={i}
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 flex items-center justify-center bg-red-700 text-white rounded-sm hover:bg-gray-100 transition"
            >
              {item.icon}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <FaWhatsapp size={20} />
          <span className="text-lg font-semibold">(13) 98754-2656</span>
        </div>
      </LayoutContainer>
    </header>
  );
}
