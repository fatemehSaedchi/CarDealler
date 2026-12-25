import {
    Section,
    SocialMediaShare,
    ProductSpecification,
    PaginatedSlider,
    Breadcrumb,
    ProductImagesSlider,
    Tabs,
    ProductDescription,
    ProductFeatures
} from "@/fa/components";
import {RatingCard} from "@/fa/components";
import {useQuery} from "@tanstack/react-query";
import {ApiSingleResponseType, CarsType} from "@/types";
import {getOneCarApi} from "@/fa/api/car";
import {useRouter} from "next/router";
import {Loading} from "@/fa/components/common/ui/loading/Loading";

export default function ProductDetail() {

    const router = useRouter()
    const {id:Id} = router.query
    const {data: CarData, isPending} = useQuery<ApiSingleResponseType<CarsType>>({
        queryKey: ["getOneCarApi", Id],
        queryFn: () => getOneCarApi({populate: ['*'], id: Id}),
        enabled: !!Id
    });

    const tabsData = [
        {title: "توضیحات", content: <ProductDescription data={CarData?.data.attributes.description}/>},
        {title: "مشخصات", content: <ProductFeatures data={CarData?.data.attributes.features}/>},
    ];

    return (
        <>
            {
                isPending ?
                    <Loading/>
                    :
                (CarData) &&
                <>
                    <Breadcrumb title={CarData.data.attributes.title}/>
                    <Section>
                        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-10">
                            <ProductImagesSlider data={CarData.data}/>
                            <div>
                                <ProductSpecification data={CarData.data}/>
                                <SocialMediaShare/>
                            </div>
                        </div>
                    </Section>
                    <Section>
                        <div
                            className="grid grid-cols-1 justify-items-stretch lg:grid-cols-2 lg:gap-11 mt-20 border-b-2 pb-10 relative h-fit">
                            <Tabs tabs={tabsData}/>
                            <RatingCard rate={CarData.data.attributes.rate}/>
                        </div>
                    </Section>
                </>
            }
            <Section className="flex flex-col 2xl:px-32">
                <h2 className="font-bold text-3xl sm:text-4xl lg:text-5xl pb-3">
                    بهترین پیشنهادهای هفته
                </h2>
                <p className="max-w-lg lg:max-w-2xl text-sm lg:text-lg leading-6 xl:leading-8 pt-2 md:pt-5">
                    با بررسی دقیق خودروها، انتخابی مطمئن و آگاهانه داشته باشید.
                </p>
                <div className="h-fit w-4/5 sm:w-full pt-10 self-center">
                    <PaginatedSlider/>
                </div>
            </Section>
        </>
    );
}
