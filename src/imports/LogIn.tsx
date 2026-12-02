import imgImage2 from "figma:asset/923ba438e647e6c6d30858d746297fa7d5c8d749.png";

function Logo() {
  return (
    <div className="absolute contents left-[338px] top-[10px]" data-name="Logo">
      <div className="absolute h-[54px] left-[339px] top-[11px] w-[52px]">
        <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 52 54">
          <ellipse cx="26" cy="27" fill="var(--fill-0, white)" id="Ellipse 1" rx="26" ry="27" />
        </svg>
      </div>
      <div className="absolute h-[47.25px] left-[341.44px] top-[14.38px] w-[47.112px]">
        <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 47.1123 47.25">
          <ellipse cx="23.5561" cy="23.625" fill="var(--fill-0, black)" id="Ellipse 2" rx="23.5561" ry="23.625" />
        </svg>
      </div>
      <div className="absolute h-[46.456px] left-[342.12px] top-[14.79px] w-[47.503px]" data-name="image 2">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <img alt="" className="absolute h-[100.07%] left-[-41.19%] max-w-none top-[-0.04%] w-[179.3%]" src={imgImage2} />
        </div>
      </div>
    </div>
  );
}

export default function LogIn() {
  return (
    <div className="bg-white border border-black border-solid overflow-clip relative rounded-[45px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] size-full" data-name="Log In">
      <div className="absolute bg-[#090000] h-[75px] left-[-1px] top-[-1px] w-[412px]" />
      <Logo />
      <div className="absolute h-[551px] left-[-300px] top-[182px] w-[1009px]" data-name="Back Logo">
        <img alt="" className="absolute inset-0 max-w-none object-cover opacity-30 pointer-events-none size-full" src={imgImage2} />
      </div>
      <div className="absolute bg-[#f8e1e1] h-[43px] left-[60px] rounded-[10px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] top-[352px] w-[289px]" data-name="Rounded rectangle" />
      <div className="absolute bg-[#f8e1e1] h-[43px] left-[60px] rounded-[10px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] top-[415px] w-[289px]" data-name="password" />
      <div className="absolute bg-black border border-solid border-white h-[43px] left-[146px] rounded-[10px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] top-[505px] w-[100px]" data-name="password" />
      <p className="absolute font-['KoHo:Regular',sans-serif] h-[22px] leading-[normal] left-[74px] not-italic opacity-50 text-[12px] text-black top-[365px] w-[113px]">Username</p>
      <p className="absolute font-['KoHo:Regular',sans-serif] h-[22px] leading-[normal] left-[74px] not-italic opacity-50 text-[12px] text-black top-[426px] w-[113px]">Password</p>
      <p className="absolute decoration-solid font-['KoHo:Regular',sans-serif] h-[22px] leading-[normal] left-[150px] not-italic opacity-50 text-[12px] text-black top-[564px] underline w-[92px]">Forgot Password?</p>
      <p className="absolute font-['KoHo:Bold',sans-serif] h-[18px] leading-[normal] left-[177px] not-italic text-[12px] text-white top-[518px] w-[42px]">LOG IN</p>
      <p className="absolute font-['KoHo:Regular',sans-serif] h-[46px] leading-[normal] left-[24px] not-italic text-[24px] text-white top-[20px] w-[305px]">FHIEL’S FASHION COUTURE</p>
    </div>
  );
}