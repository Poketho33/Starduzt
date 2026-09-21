// import Link from "next/link";

export default function Footer() {



    return (
        <div className="min-h-[400px] bg-background relative overflow-hidden p-12 lg:px-16 flex flex-row justify-between border-t-2">
            <svg width="100%" viewBox="0 0 1850 340" fill="none" xmlns="http://www.w3.org/2000/svg" 
                className="absolute -bottom-20 left-0 stroke-tertiary"
            >
                <path className="footer-decor-solid" d="M35.2686 338.908C187.14 177.372 461.874 15.9925 955.769 1.4209C1421.69 -12.3255 1692.58 129.876 1849.27 287.447"  ></path>
                <path className="footer-decor-solid" d="M0.268638 199.088C164.321 94.5817 403.312 11.6727 750.769 1.42154C1267.16 -13.8139 1543.97 162.512 1691.27 339.014"></path>
                <path opacity="0.5" d="M35.2686 338.908C187.14 177.372 461.874 15.9925 955.769 1.4209C1421.69 -12.3255 1692.58 129.876 1849.27 287.447"></path>
                <path opacity="0.5" d="M0.268638 199.088C164.321 94.5817 403.312 11.6727 750.769 1.42154C1267.16 -13.8139 1543.97 162.512 1691.27 339.014"></path>
            </svg>

            <div className="gap-x-8 flex flex-row items-end">
                <div className="h-[350px] w-[250px] bg-white"></div>
                <p className="text-sm">© All Rights Reserved | 2026</p>
            </div>

            <div className="w-[200px]">
                <p className="">link</p>
                <p className="">link</p>
                <p className="">link</p>
                <p className="">link</p>
            </div>
        </div>
    )
}