import {
    IonAvatar,
    IonBackButton,
    IonBadge,
    IonButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonCol,
    IonContent,
    IonGrid,
    IonHeader,
    IonIcon,
    IonImg,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
    IonItem,
    IonLabel,
    IonList,
    IonLoading,
    IonModal,
    IonPage,
    IonRefresher,
    IonRefresherContent,
    IonRouterLink,
    IonRow,
    IonSearchbar,
    IonSkeletonText,
    IonText,
    IonTitle,
    IonToolbar,
    RefresherEventDetail,
    SearchbarCustomEvent,
    useIonViewWillEnter,
} from "@ionic/react";
import {
    chevronBackOutline,
    chevronDownCircleOutline,
    mailUnread,
    optionsOutline,
} from "ionicons/icons";
import { useRef, useState } from "react";
import { postRequest } from "../../service/axios-api";
import useStorage from "../../hooks/useStorage";

const LuckyDrawPage: React.FC = () => {
    const modal = useRef<HTMLIonModalElement>(null);
    const { StorageAccessToken, setStorageHomePromotions, StorageHeader, setStorageHeader, StorageHomePromotions, StorageUser } = useStorage
    const [coupons, setCoupons] = useState<Array<object>>([])
    const [initialCoupons, setInitialCoupons] = useState<Array<object>>([])
    const [isCouponLoading, setIsCouponLoading] = useState<boolean>(false)
    const [userInput, setUserInput] = useState<string>('')
    const [isSearching, setIsSearching] = useState<boolean>(false)
    const [headerSrc, setHeaderSrc] = useState<string | undefined>('')
    const [accessToken, setAccessToken] = useState<string>('')
    const [userId, setUserId] = useState<number>()
    const [offset, setOffset] = useState<number>(0)

    const getHeaderSrc = async (token?: string | null) => {
        try {
            const activeToken = token || (await StorageAccessToken());
            if (activeToken) {
                const data = {
                    access_token: activeToken
                };
                const res = await postRequest('/main-banner', data);
                const banner = res?.data?.result?.banner;
                if (banner) {
                    setHeaderSrc(banner);
                    setStorageHeader(banner);
                }
            }
        } catch (err: any) {
            console.log(err);
        }
    };

    const getCoupons = async (token: string, uid: number | undefined) => {
        try {
            const data = {
                access_token: token,
                uid: uid
            }
            const res = await postRequest(`/all-point?offset=${offset}&limit=25`, data)
            setCoupons((prevCoupons) => [...prevCoupons, ...res?.data?.result?.data])
            setInitialCoupons((prevCoupons) => [...prevCoupons, ...res?.data?.result?.data])
            setOffset((prevOffset) => prevOffset + 25)
        } catch (err: any) {
            console.log(err)
        }
        setIsCouponLoading(false)
    }

    useIonViewWillEnter(async () => {
        const storagePromotions = await StorageHomePromotions(false)
        const storageHeader = await StorageHeader()
        if (storageHeader) {
            setHeaderSrc(storageHeader);
        }

        const token = await StorageAccessToken()
        const storageUid = await StorageUser()
        setAccessToken(token)
        setUserId(storageUid)

        await getCoupons(token, storageUid)
        getHeaderSrc(token);
    });

    const handleInputChange = (e: SearchbarCustomEvent) => {
        const { value } = e.detail;
        setIsSearching(true)
        setUserInput(value || '')
    }

    const handleSearching = async () => {
        if (userInput != '') {
            const filteredCoupons = initialCoupons.filter(
                (priv:any) => 
                priv.toLowerCase().includes(userInput.toLowerCase())
            )
            setCoupons(filteredCoupons)
        } else {
            // const storagePrivileges = await StorageHomePromotions(false)
            setCoupons(initialCoupons)
        }
        setIsSearching(false)
    }

    const handleRefresh = async (event: CustomEvent<RefresherEventDetail>) => {
        setIsCouponLoading(true)
        // Any calls to load data go here
        // const token = await StorageAccessToken()
        const token = await StorageAccessToken()
        const storageUid = await StorageUser()

        await getCoupons(token, storageUid)
        event.detail.complete();
        // setTimeout(async () => {
        // }, 2000);
    }

    return (
        <IonPage>
            <IonHeader className="">
                <IonGrid
                    style={{
                        paddingTop: "calc(env(safe-area-inset-top, 20px) + 8px)",
                        position: "relative",
                        ...(headerSrc ? { backgroundImage: `url(data:image/jpeg;base64,${headerSrc})` } : {})
                    }}
                    className="ion-page-header-xs"
                >
                    <IonBackButton
                        color="light"
                        defaultHref="/profile"
                        className="ion-position-absolute"
                        style={{
                            left: "12px",
                            top: "calc(env(safe-area-inset-top, 20px) + 8px)",
                            zIndex: 10,
                        }}
                        text=""
                    />
                    <IonRow className="ion-justify-content-center ion-align-items-center">
                        <h1 style={{ margin: "0", lineHeight: 1 }} className="ion-text-light">
                            <IonText className="ion-text-uppercase ion-text-3xl ion-font-semibold">
                                Coupon
                            </IonText>
                        </h1>
                    </IonRow>
                </IonGrid>
                <IonRow className="ion-bg-light ion-w-full">
                    <IonRow className="ion-bg-searchbar ion-w-full ion-margin ion-rounded-xl ion-align-items-center">
                        <IonCol size="11.5">
                            {/* Undefined give error in log -- To Check */}
                            <IonSearchbar
                                style={{ paddingRight: 0 }}
                                placeholder="Cari..."
                                value={userInput}
                                showClearButton="never"
                                showCancelButton="never"
                                onIonChange={(e) => handleInputChange(e)}
                            ></IonSearchbar>
                        </IonCol>
                    </IonRow>
                </IonRow>
            </IonHeader>
            <IonContent>
                <IonRefresher
                    style={{ zIndex: 999 }}
                    slot="fixed"
                    pullFactor={0.5}
                    pullMin={100}
                    pullMax={200}
                    onIonRefresh={handleRefresh}
                >
                    <IonRefresherContent></IonRefresherContent>
                </IonRefresher>
                <IonList lines="none">
                    {!isCouponLoading ? (
                        coupons && coupons.map((value: any, index: number) => {
                            return (
                                <IonItem detail={false} key={index} className="ion-p-none ion-my-4 ion-mx-4 ion-text-center ion-coupon-border ion-rounded-xl">
                                    {value}
                                </IonItem>
                            )
                        })
                    ) : (
                        <>
                            <IonCol size="6" className="ion-p-none ion-p-1 ion-my-2 ion-text-center" >
                                <IonItem
                                    className="ion-my-2 ion-mb-3 ion-mb-3 pe-4"
                                    style={{ display: "block" }}
                                >
                                    <IonRow className="ion-w-full">
                                        <IonCol size="12">
                                            <IonSkeletonText animated={true} className="ion-h-36 ion-w-full ion-rounded-lg"></IonSkeletonText>
                                        </IonCol>
                                        <IonText className="ion-text-sm ion-mx-3">
                                            <p className="ion-m-none ion-font-bold">
                                                <IonSkeletonText animated={true} className="ion-h-4 ion-w-20 ion-rounded-md"></IonSkeletonText>
                                            </p>
                                            <p className="ion-m-none" style={{ color: "#A7A7A7" }}>
                                                <IonSkeletonText animated={true} className="ion-h-4 ion-w-36 ion-rounded-md "></IonSkeletonText>
                                            </p>
                                        </IonText>
                                    </IonRow>
                                </IonItem>
                            </IonCol>
                            <IonCol size="6" className="ion-p-none ion-p-1 ion-my-2 ion-text-center" >
                                <IonItem
                                    className="ion-my-2 ion-mb-3 ion-mb-3 pe-4"
                                    style={{ display: "block" }}
                                >
                                    <IonRow className="ion-w-full">
                                        <IonCol size="12">
                                            <IonSkeletonText animated={true} className="ion-h-36 ion-w-full ion-rounded-lg"></IonSkeletonText>
                                        </IonCol>
                                        <IonText className="ion-text-sm ion-mx-3">
                                            <p className="ion-m-none ion-font-bold">
                                                <IonSkeletonText animated={true} className="ion-h-4 ion-w-20 ion-rounded-md"></IonSkeletonText>
                                            </p>
                                            <p className="ion-m-none" style={{ color: "#A7A7A7" }}>
                                                <IonSkeletonText animated={true} className="ion-h-4 ion-w-36 ion-rounded-md "></IonSkeletonText>
                                            </p>
                                        </IonText>
                                    </IonRow>
                                </IonItem>
                            </IonCol>
                            <IonCol size="6" className="ion-p-none ion-p-1 ion-my-2 ion-text-center" >
                                <IonItem
                                    className="ion-my-2 ion-mb-3 ion-mb-3 pe-4"
                                    style={{ display: "block" }}
                                >
                                    <IonRow className="ion-w-full">
                                        <IonCol size="12">
                                            <IonSkeletonText animated={true} className="ion-h-36 ion-w-full ion-rounded-lg"></IonSkeletonText>
                                        </IonCol>
                                        <IonText className="ion-text-sm ion-mx-3">
                                            <p className="ion-m-none ion-font-bold">
                                                <IonSkeletonText animated={true} className="ion-h-4 ion-w-20 ion-rounded-md"></IonSkeletonText>
                                            </p>
                                            <p className="ion-m-none" style={{ color: "#A7A7A7" }}>
                                                <IonSkeletonText animated={true} className="ion-h-4 ion-w-36 ion-rounded-md "></IonSkeletonText>
                                            </p>
                                        </IonText>
                                    </IonRow>
                                </IonItem>
                            </IonCol>
                            <IonCol size="6" className="ion-p-none ion-p-1 ion-my-2 ion-text-center" >
                                <IonItem
                                    className="ion-my-2 ion-mb-3 ion-mb-3 pe-4"
                                    style={{ display: "block" }}
                                >
                                    <IonRow className="ion-w-full">
                                        <IonCol size="12">
                                            <IonSkeletonText animated={true} className="ion-h-36 ion-w-full ion-rounded-lg"></IonSkeletonText>
                                        </IonCol>
                                        <IonText className="ion-text-sm ion-mx-3">
                                            <p className="ion-m-none ion-font-bold">
                                                <IonSkeletonText animated={true} className="ion-h-4 ion-w-20 ion-rounded-md"></IonSkeletonText>
                                            </p>
                                            <p className="ion-m-none" style={{ color: "#A7A7A7" }}>
                                                <IonSkeletonText animated={true} className="ion-h-4 ion-w-36 ion-rounded-md "></IonSkeletonText>
                                            </p>
                                        </IonText>
                                    </IonRow>
                                </IonItem>
                            </IonCol>

                        </>
                    )}
                </IonList>
                <IonInfiniteScroll onIonInfinite={
                    (ev) => {
                        getCoupons(accessToken, userId);
                        setTimeout(() => {
                            ev.target.complete()
                        }, 500);
                    }
                }>
                    <IonInfiniteScrollContent loadingText="Loading more data..."></IonInfiniteScrollContent>
                </IonInfiniteScroll>
                <IonLoading isOpen={isSearching} duration={3000} spinner="circles" onIonLoadingWillPresent={handleSearching} />
            </IonContent>

        </IonPage>
    );
};

export default LuckyDrawPage;
