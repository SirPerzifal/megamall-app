import {
    IonBackButton,
    IonBadge,
    IonButton,
    IonCheckbox,
    IonCol,
    IonContent,
    IonFooter,
    IonGrid,
    IonHeader,
    IonIcon,
    IonImg,
    IonInput,
    IonItem,
    IonList,
    IonPage,
    IonRouterLink,
    IonRow,
    IonText,
    IonTitle,
    IonToolbar,
    useIonViewWillEnter,
} from "@ionic/react";
import "./PromotionsDetailPage.css";
import { SyntheticEvent, useState } from "react";
import useHideIonTabBar from "../../hooks/UserHideIonTabBar";
import { arrowBackCircleOutline, chevronBackOutline, mailOpenOutline, mailOutline, mailUnread, mailUnreadOutline, optionsOutline } from "ionicons/icons";
import { postRequest } from "../../service/axios-api";
import useStorage from "../../hooks/useStorage";
import { RouteComponentProps } from "react-router";
import { useParams } from 'react-router';
import PromotionsPage from "./PromotionsPage";

interface IPromotion {
    date: string
    details: string
    main_banner: string
    message: string
    shop: string
    terms_and_conditions: string
    title: string
}

const PromotionsDetailPage: React.FC = () => {
    useHideIonTabBar();
    const { id } = useParams<{ id: string }>();

    const { StorageAccessToken, StorageUser, StorageHeader, setStorageHeader } = useStorage
    const [promotion, setPromotion] = useState<IPromotion>()
    // const [notification, setNotification] = useState<INotification>({
    //     id: null,
    //     message: "",
    //     notif_message: "",
    //     type: "",
    //     is_read: false,
    //     since: ""
    // })
    const [isLoading, setIsLoading] = useState<boolean>(false)
    const [headerSrc, setHeaderSrc] = useState<string | undefined>('')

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


    const getNotificationDetail = async (token: string, uid: number) => {
        try {
            const data = {
                access_token: token,
                uid: uid
            }
            const res = await postRequest(`/promotions/${id}`, data)
            setPromotion(res?.data?.result)
            // setNotification(res?.data?.result)
        } catch (err: any) {
            console.log(err)
        }
    }

    useIonViewWillEnter(async () => {
        setIsLoading(true)
        const storageHeader = await StorageHeader()
        if (storageHeader) {
            setHeaderSrc(storageHeader);
        }

        const token = await StorageAccessToken()
        const uid = await StorageUser()
        getNotificationDetail(token, uid)
        getHeaderSrc(token)
    });

    return (
        <IonPage>
            <IonHeader className="">
                <IonGrid style={{ paddingTop: "40px", ...(headerSrc ? { backgroundImage: `url(data:image/jpeg;base64,${headerSrc})` } : {}) }} className="ion-page-header-lg">
                    <IonBackButton
                        color="light"
                        className="ion-position-absolute ion-mx-3 ion-text-xl"
                        text=""
                    />
                    {/* <IonRow className="ion-justify-content-center ion-align-items-center">
                        <h1 style={{ margin: "0", lineHeight: 1 }}>
                            <IonText className="ion-text-uppercase ion-text-3xl ion-font-semibold">
                                promotions
                            </IonText>
                        </h1>
                    </IonRow> */}
                </IonGrid>
                <IonRow className="ion-bg-light ion-w-full ion-px-4 ion-position-absolute" style={{ top: "100px", background: "transparent" }}>
                    {promotion?.main_banner && (
                        <IonImg
                            src={`data:image/jpeg;base64,${promotion?.main_banner}`}
                            alt={`${promotion?.shop} Promotions Image`}
                            className="ion-w-full ion-my-2"
                            onIonImgDidLoad={(e: any) => e.target.classList.add('show')}
                        />
                    )}
                    <IonText className="ion-text-sm ion-text-start">
                        <p className="ion-m-none ion-font-semibold ion-text-2xl" style={{ color: "#000" }}>{promotion?.title}</p>
                        <p className="ion-m-none ion-text-xs ion-mt-1 ion-text-lg" style={{ color: "#000" }}>
                            {promotion?.date}
                        </p>
                    </IonText>
                    <hr color="primary" className="ion-w-full" />
                    {/* <IonRow className="ion-bg-searchbar ion-w-full ion-margin ion-rounded-xl ion-align-items-center">
                    </IonRow> */}
                </IonRow>
                <IonRow className="ion-bg-light ion-w-full ion-px-4">
                    {promotion?.main_banner && (
                        <IonImg
                            src={`data:image/jpeg;base64,${promotion?.main_banner}`}
                            alt={`${promotion?.shop} Promotions Image`}
                            className="ion-w-full ion-h-32 ion-my-2"
                            style={{ opacity: "0" }}
                            onIonImgDidLoad={(e: any) => e.target.classList.add('show')}
                        />
                    )}
                    <IonText className="ion-text-sm ion-text-start" style={{ opacity: "0" }}>
                        <p className="ion-m-none ion-font-semibold ion-text-2xl" style={{ color: "#000" }}>{promotion?.title}</p>
                        <p className="ion-m-none ion-text-xs ion-mt-1 ion-text-lg" style={{ color: "#000" }}>
                            {promotion?.date}
                        </p>
                    </IonText>
                    {/* <IonRow className="ion-bg-searchbar ion-w-full ion-margin ion-rounded-xl ion-align-items-center">
                    </IonRow> */}
                </IonRow>
            </IonHeader>
            <IonContent fullscreen className="ion-padding-horizontal ion-apps-bg">
                {/* https://res.cloudinary.com/dyqsjhine/image/upload/v1692088601/megamall/logo-megamall.png */}
                <IonGrid style={{ marginTop: "40px" }}>
                    <IonText className="ion-text-sm ion-text-start">
                        <p className="ion-m-none ion-font-semibold ion-text-2xl" style={{ color: "#000" }}>Details</p>
                    </IonText>
                    {promotion?.details !== undefined && (
                        <IonText className="ion-text-sm ion-text-start">
                            <div dangerouslySetInnerHTML={{ __html: promotion?.details }}></div>
                        </IonText>
                    )}
                    <IonText className="ion-text-sm ion-text-start">
                        <p className="ion-m-none ion-font-semibold ion-text-2xl" style={{ color: "#000" }}>Terms and Conditions</p>
                    </IonText>
                    {promotion?.details !== undefined && (
                        <IonText className="ion-text-sm ion-text-start">
                            <div dangerouslySetInnerHTML={{ __html: promotion?.terms_and_conditions }}></div>
                        </IonText>
                    )}
                </IonGrid>
            </IonContent>
        </IonPage>
    );
};

export default PromotionsDetailPage;
