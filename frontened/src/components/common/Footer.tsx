import logo from "../../assests/images/gologo1.png";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      className="relative bg-[#E9FEEF] py-8 px-4 flex flex-col md:flex-row items-center 
      md:justify-between text-center md:text-left"
    >
      {/* Left side logo */}
      <div className="absolute left-0 top-1/2 -translate-y-1/2 flex items-center">
        <img
          src={logo}
          alt="GeeCom Logo"
          className="h-auto w-20 object-contain px-1 scale-110"
        />
      </div>

      {/* Text + copyright */}
      <div
        className="flex flex-col items-center w-full pl-20 md:pl-24 
        space-y-2 md:space-y-0 md:flex-row md:justify-between mr-6"
      >
        {/* Force single line per block */}
        <span className="block text-[16px] md:text-[20px] text-black whitespace-nowrap">
          Made in India by GeeCom India
        </span>

        <p className="block text-[16px] md:text-[20px] text-black whitespace-nowrap">
          Copyright © GeeCom India {currentYear}
        </p>
      </div>
    </footer>
  );
};

export default Footer;
