import imgImage2 from "figma:asset/923ba438e647e6c6d30858d746297fa7d5c8d749.png";

export default function Logo() {
  return (
    <div className="relative size-full" data-name="Logo">
      <div className="absolute h-[54px] left-0 top-0 w-[52px]">
        <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 52 54">
          <ellipse cx="26" cy="27" fill="var(--fill-0, white)" id="Ellipse 1" rx="26" ry="27" />
        </svg>
      </div>
      <div className="absolute h-[47.25px] left-[2.44px] top-[3.38px] w-[47.112px]">
        <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 47.1123 47.25">
          <ellipse cx="23.5561" cy="23.625" fill="var(--fill-0, black)" id="Ellipse 2" rx="23.5561" ry="23.625" />
        </svg>
      </div>
      <div className="absolute h-[46.456px] left-[3.12px] top-[3.79px] w-[47.503px]" data-name="image 2">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <img alt="" className="absolute h-[100.07%] left-[-41.19%] max-w-none top-[-0.04%] w-[179.3%]" src={imgImage2} />
        </div>
      </div>
    </div>
  );
}