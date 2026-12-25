import Link from "next/link";

export function Logo() {
    return (
        <Link className="order-1 lg:pt-7 basis-3/5 sm:basis-4/5 lg:basis-auto" href="/">
            <span className="inline-flex items-center gap-2 text-2xl font-bold text-secondary-400">
                موبیل
                <span aria-hidden="true" className="inline-block w-[37px] h-[37px]"
                      style={{backgroundImage: "url('/assets/images/logo.png')", backgroundSize: '181px 37px', backgroundPosition: 'left center', backgroundRepeat: 'no-repeat'}}/>
            </span>
        </Link>
    );
}
