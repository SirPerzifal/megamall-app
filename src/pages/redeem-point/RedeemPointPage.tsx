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
import "./RedeemPointPage.css";
import { postRequest } from "../../service/axios-api";
import useStorage from "../../hooks/useStorage";

const RedeemPointPage: React.FC = () => {
    const modal = useRef<HTMLIonModalElement>(null);
    const { StorageAccessToken, setStorageHomePromotions, StorageHomePromotions, setStorageHomePointItems, StorageHomePointItems } = useStorage
    const [pointItems, setPointItems] = useState<Array<object>>([])
    const [isPointItemsLoading, setIsPointItemsLoading] = useState<boolean>(false)
    const [userInput, setUserInput] = useState<string>('')
    const [isSearching, setIsSearching] = useState<boolean>(false)

    const getPointItems = async (token: string) => {
        if (token != '') {
            try {
                const data = {
                    access_token: token
                }
                const res = await postRequest('/point-redemption', data)
                setPointItems(res?.data?.result?.data)
                setStorageHomePointItems(res?.data?.result?.data)
            } catch (err: any) {
                console.log(err)
            }
        }
        setIsPointItemsLoading(false)
    }

    useIonViewWillEnter(async () => {
        const storagePointItems = await StorageHomePointItems(false)
        // const token = await AccessToken()

        const token = await StorageAccessToken()
        if (storagePointItems === null || storagePointItems.length === 5) {
            setIsPointItemsLoading(true)
            await getPointItems(token)
        } else {
            setPointItems(storagePointItems)
        }
    });

    const handleInputChange = (e: SearchbarCustomEvent) => {
        const { value } = e.detail;
        setIsSearching(true)
        setUserInput(value || '')
    }

    const handleSearching = async () => {
        if (userInput != '') {
            const storagePointItems = await StorageHomePointItems(false)
            const q = userInput.toLowerCase()
            const filteredPointItems = (storagePointItems ?? []).filter(
                (priv: any) =>
                    String(priv?.title ?? "").toLowerCase().includes(q)
            );
            setPointItems(filteredPointItems)
        } else {
            const storagePointItems = await StorageHomePointItems(false)
            setPointItems(storagePointItems)
        }
        setIsSearching(false)
    }

    const handleRefresh = async (event: CustomEvent<RefresherEventDetail>) => {
        setIsPointItemsLoading(true)
        // Any calls to load data go here
        // const token = await StorageAccessToken()
        const token = await StorageAccessToken()

        await getPointItems(token)
        event.detail.complete();
        // setTimeout(async () => {
        // }, 2000);
    }

    return (
        <IonPage>
            <IonHeader className="">
                <IonGrid style={{ paddingTop: "40px" }} className="ion-page-header-xs">
                    <IonBackButton
                        color="light"
                        className="ion-position-absolute ion-mx-3"
                        text=""
                    />
                    <IonRow className="ion-justify-content-center ion-align-items-center">
                        <h1 style={{ margin: "0", lineHeight: 1 }}>
                            <IonText className="ion-text-uppercase ion-text-3xl ion-font-semibold">
                                redeem points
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
                        {/* <IonCol size="2.5">
                            <IonButton
                                className="ion-w-full"
                                color="none"
                                id="open-modal"
                                expand="block"
                            >
                                <IonIcon
                                    icon={optionsOutline}
                                    className="ion-icon ion-w-full"
                                    size="large"
                                    style={{ color: "#666666" }}
                                />
                            </IonButton>
                        </IonCol> */}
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

                <IonModal
                    ref={modal}
                    trigger="open-modal"
                    initialBreakpoint={0.35}
                    breakpoints={[0, 0.25, 0.35, 0.5, 0.75]}
                >
                    <IonContent className="ion-padding">
                        {/* <IonSearchbar onClick={() => modal.current?.setCurrentBreakpoint(0.75)} placeholder="Search"></IonSearchbar> */}
                        <IonList>
                            <IonItem>
                                <IonText>ALL</IonText>
                            </IonItem>
                            <IonItem>
                                <IonText>Fashion</IonText>
                            </IonItem>
                            <IonItem>
                                <IonText>F&B</IonText>
                            </IonItem>
                            <IonItem>
                                <IonText>Beauty</IonText>
                            </IonItem>
                            <IonItem>
                                <IonText>Lifestyle</IonText>
                            </IonItem>
                            <IonItem>
                                <IonText>Kids</IonText>
                            </IonItem>
                        </IonList>
                    </IonContent>
                </IonModal>

                <IonList lines="none">
                    <IonRow>
                        {!isPointItemsLoading ? (
                            pointItems && pointItems.map((value: any, index: number) => {
                                return (
                                    <IonCol size="6" className="ion-p-none ion-p-1 ion-my-2 ion-text-center" key={index}>
                                        <IonRouterLink
                                            routerLink={`/home/point-items/${value?.id}`}
                                            routerDirection="forward"
                                            className=""
                                        >
                                            <IonRow>
                                                <IonCol size="12">
                                                    {value?.image && (
                                                        <IonImg
                                                            src={`data:image/jpeg;base64,${value?.image}`}
                                                            alt={`${value?.shop} Point Items Image`}
                                                            className="ion-w-full ion-my-2"
                                                            onIonImgDidLoad={(e: any) => e.target.classList.add('show')}
                                                        // style={{objectFit: "cover", objectPosition: "center left", height: "200px"}}
                                                        />
                                                    )}
                                                </IonCol>
                                                <IonText className="ion-text-sm ion-mx-3 ion-text-start">
                                                    <p className="ion-m-none ion-font-semibold ion-text-lg" style={{ color: "#000" }}>{value?.title}</p>
                                                    <p className="ion-m-none ion-text-sm ion-font-semibold ion-text-gray">
                                                        {value.point}
                                                    </p>
                                                </IonText>
                                            </IonRow>
                                        </IonRouterLink>
                                    </IonCol>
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
                    </IonRow>
                </IonList>
                <IonLoading isOpen={isSearching} duration={3000} spinner="circles" onIonLoadingWillPresent={handleSearching} />
            </IonContent>

        </IonPage>
    );
};

export default RedeemPointPage;
