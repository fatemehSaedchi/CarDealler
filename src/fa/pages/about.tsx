import {HeroSection, OurTeam, Section, Map, ServicesList} from "@/fa/components";
import { useQuery} from "@tanstack/react-query";
import {ApiResponseType, ServicesType, TeamMemberType} from "@/types";
import {getAllServicesApi, getAllTeamMembersApi} from "@/fa/api";


export default function About() {

    const {data: servicesData} = useQuery<ApiResponseType<ServicesType>>({
        queryKey: ["getAllServicesApi"],
        queryFn: ()=> getAllServicesApi({
            populate: ['*']
        })
    })

    const {data: TeamData} = useQuery<ApiResponseType<TeamMemberType>>({
        queryKey: ["getAllTeamMembersApi"],
        queryFn: ()=>getAllTeamMembersApi({
            populate: ['*']
        })
    })

    return (
        <>
            <HeroSection title={"درباره موبیل"} backGround={'bg-about-banner'}/>
            <Section>
                <div className="pt-7 sm:pt-14 md:pt-20 sm:flex sm:gap-10 lg:gap-14">
                    <div className="flex flex-col gap-1 sm:gap-3 md:gap-5 lg:gap-6 sm:basis-[40%]">
                        <h2 className="text-xs sm:text-sm md:text-lg text-primary-100 font-semibold tracking-[4px]">فرایند</h2>
                        <h3 className="font-bold text-xl md:text-2xl lg:text-[35px] xl:text-[45px]">شیوه کار ما</h3>
                    </div>
                    <p className="sm:basis-6/12 lg:basis-7/12 max-w-2xl text-xs md:text-sm xl:text-base pt-2 md:pt-5 lg:pt-7 leading-5">
                        خدمات ما برای انتخاب آسان‌تر خودرو و خریدی مطمئن طراحی شده‌اند.
                    </p>
                </div>
                <div className="flex flex-wrap pt-7 md:pt-11">
                    {
                        servicesData && <ServicesList data={servicesData}
                                      className={"basis-1/2 md:basis-1/4 px-5 xl:px-9 py-6 xl:py-14 shadow-none justify-normal items-start"}
                                      cardNumber={4} topBar={true}/>
                    }
                </div>
            </Section>
            <Map className={'mb-10 lg:mb-28'}/>
            <Section>
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-24 lg:gap-48">
                    <h3 className="font-bold text-2xl md:text-4xl xl:text-5xl">
                        تیم ما
                    </h3>
                    <p className="text-xs md:text-sm xl:text-base leading-5 sm:basis-3/5 lg:basis-1/2">
                        اعضای تیم ما تخصص‌ها و علاقه‌های متنوع خود را در همه بخش‌های خدمات به کار می‌گیرند. با همکاری نزدیک برای اجرای روان امور و رضایت مشتریان تلاش می‌کنیم. هدف مشترک ما نوآوری و ارائه بهترین راهکارهای خودرویی است.
                    </p>
                </div>
                {
                    TeamData && <OurTeam data={TeamData}/>
                }
            </Section>
        </>
    )
}

// export async function getStaticProps() {
//
//     const queryClient = new QueryClient()
//
//     await queryClient.prefetchQuery({
//         queryKey: ["getAllServicesApi"],
//         queryFn: () => getAllServicesApi({
//             populate: ['*']
//         })
//     })
//
//     await queryClient.prefetchQuery({
//         queryKey: ["getAllTeamMembersApi"],
//         queryFn: () => getAllTeamMembersApi({
//             populate: ['*']
//         })
//     })
//
//     return {props: {dehydratedState: dehydrate(queryClient)}}
// }

