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
    IonLabel,
    IonList,
    IonPage,
    IonRouterLink,
    IonRow,
    IonSegment,
    IonSegmentButton,
    IonText,
    IonTitle,
    IonToolbar,
    useIonViewWillEnter,
} from "@ionic/react";
import "./PrivilegesDetailPage.css";
import { SyntheticEvent, useState } from "react";
import useHideIonTabBar from "../../hooks/UserHideIonTabBar";
import { arrowBackCircleOutline, chevronBackOutline, mailOpenOutline, mailOutline, mailUnread, mailUnreadOutline, optionsOutline } from "ionicons/icons";
import { postRequest } from "../../service/axios-api";
import useStorage from "../../hooks/useStorage";
import { RouteComponentProps } from "react-router";
import { useParams } from 'react-router';

interface IPrivileges {
    id: number
    title: string
    date_validity: string
    image: string
    details: string | TrustedHTML
    message: string | TrustedHTML
    terms_and_conditions: string | TrustedHTML
    other_info: string
}

const PrivilegesDetailPage: React.FC = () => {
    useHideIonTabBar();
    const { id } = useParams<{ id: string }>();

    const { StorageAccessToken, StorageUser, StorageHeader, setStorageHeader } = useStorage
    const [privileges, setPrivileges] = useState<IPrivileges>()
    const [isLoading, setIsLoading] = useState<boolean>(false)
    const [isDetails, setIsDetails] = useState<boolean>(true);
    const [isTerms, setIsTerms] = useState<boolean>(false);
    const [isOther, setIsOther] = useState<boolean>(false);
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


    const getPrivilegesDetail = async (token: string, uid: number) => {
        try {
            const data = {
                access_token: token,
                uid: uid
            }
            const res = await postRequest(`/privileges/${id}`, data)
            setPrivileges(res?.data?.result)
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
        getPrivilegesDetail(token, uid)
        getHeaderSrc(token)
    });

    const handleClick = (e: SyntheticEvent, tabs: string) => {
        e.preventDefault();
        if (tabs && tabs === "details") {
            setIsDetails(true)
            setIsTerms(false)
            setIsOther(false)
        } else if (tabs && tabs === "terms") {
            setIsTerms(true)
            setIsDetails(false)
            setIsOther(false)
        } else {
            setIsOther(true)
            setIsDetails(false)
            setIsTerms(false)
        }
    };


    return (
        <IonPage>
            <IonHeader className="">
                <IonGrid style={{ paddingTop: "40px", ...(headerSrc ? { backgroundImage: `url(data:image/jpeg;base64,${headerSrc})` } : {}) }} className="ion-page-header-xs">
                    <IonBackButton
                        color="light"
                        className="ion-position-absolute ion-mx-3 ion-text-xl"
                        text=""
                    />
                    <IonRow className="ion-justify-content-center ion-align-items-center">
                        <h1 style={{ margin: "0", lineHeight: 1 }} className="ion-text-light">
                            <IonText className="ion-text-uppercase ion-text-3xl ion-font-semibold">
                                Privileges
                            </IonText>
                        </h1>
                    </IonRow>
                </IonGrid>
                <IonRow className="ion-bg-light ion-w-full ion-px-4">
                    {privileges?.image && (
                        <IonImg
                            src={`data:image/jpeg;base64,${privileges?.image}`}
                            alt={`${privileges?.title} Point Items Image`}
                            className="ion-w-full ion-my-2 ion-w-auto"
                            onIonImgDidLoad={(e: any) => e.target.classList.add('show')}
                        />
                    )}
                    <IonText className="ion-text-sm ion-text-start" color="primary">
                        <p className="ion-m-none ion-font-semibold ion-text-2xl" style={{ color: "#000" }}>{privileges?.title}</p>
                        <p className="ion-m-none ion-font-medium ion-mt-1 ion-text-md ion-text-gray" style={{ lineHeight: "10px" }}>
                            Valid until: {privileges?.date_validity}
                        </p>
                    </IonText>
                    <hr color="light" className="ion-w-full" />
                </IonRow>
                <IonRow className="ion-bg-light ion-w-full ion-px-4">
                    <IonSegment value={isDetails ? "details" : isTerms ? "terms" : "other"}>
                        <IonSegmentButton
                            value="details"
                            onClick={(e) => {
                                handleClick(e, "details");
                            }}
                        >
                            <IonLabel
                                className="ion-text-uppercase"
                                style={{ color: "#358246" }}
                            >
                                Details
                            </IonLabel>
                        </IonSegmentButton>
                        <IonSegmentButton
                            value="terms"
                            onClick={(e) => {
                                handleClick(e, "terms");
                            }}
                        >
                            <IonLabel
                                className="ion-text-uppercase"
                                style={{ color: "#358246" }}
                            >
                                T&C
                            </IonLabel>
                        </IonSegmentButton>
                        <IonSegmentButton
                            value="other"
                            onClick={(e) => {
                                handleClick(e, "other");
                            }}
                        >
                            <IonLabel
                                className="ion-text-uppercase"
                                style={{ color: "#358246" }}
                            >
                                Other Info
                            </IonLabel>
                        </IonSegmentButton>
                    </IonSegment>
                </IonRow>
            </IonHeader>
            <IonContent fullscreen className="ion-padding-horizontal ion-apps-bg">
                <IonGrid>
                    {/* <IonSegment value={isDetails ? "details" : isTerms ? "terms" : "other"}>
                        <IonSegmentButton
                            value="details"
                            onClick={(e) => {
                                handleClick(e, "details");
                            }}
                        >
                            <IonLabel
                                className="ion-text-uppercase"
                                style={{ color: "#358246" }}
                            >
                                Details
                            </IonLabel>
                        </IonSegmentButton>
                        <IonSegmentButton
                            value="terms"
                            onClick={(e) => {
                                handleClick(e, "terms");
                            }}
                        >
                            <IonLabel
                                className="ion-text-uppercase"
                                style={{ color: "#358246" }}
                            >
                                T&C
                            </IonLabel>
                        </IonSegmentButton>
                        <IonSegmentButton
                            value="other"
                            onClick={(e) => {
                                handleClick(e, "other");
                            }}
                        >
                            <IonLabel
                                className="ion-text-uppercase"
                                style={{ color: "#358246" }}
                            >
                                Other Info
                            </IonLabel>
                        </IonSegmentButton>
                    </IonSegment> */}
                    {isDetails && (
                        privileges?.details !== undefined && (
                            <IonText className="ion-text-sm ion-text-start">
                                <div dangerouslySetInnerHTML={{ __html: privileges?.details }}></div>
                            </IonText>
                        )
                    )}

                    {isTerms && (
                        privileges?.terms_and_conditions !== undefined && (
                            <IonText className="ion-text-sm ion-text-start">
                                <div dangerouslySetInnerHTML={{ __html: privileges?.terms_and_conditions }}></div>
                            </IonText>
                        )
                    )}

                    {isOther && (
                        privileges?.other_info !== undefined && (
                            <IonText className="ion-text-sm ion-text-start">
                                <div dangerouslySetInnerHTML={{ __html: privileges?.other_info }}></div>
                            </IonText>
                        )
                    )}

                </IonGrid>
            </IonContent>
        </IonPage>
    );
};

export default PrivilegesDetailPage;
