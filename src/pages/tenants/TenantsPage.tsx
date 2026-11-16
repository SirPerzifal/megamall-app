import {
    IonBackButton,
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
import "./TenantsPage.css";
import { SyntheticEvent, useState } from "react";
import useHideIonTabBar from "../../hooks/UserHideIonTabBar";
import { arrowBackCircleOutline, call, callOutline, chevronBackOutline, link, location, logoInstagram, logoWhatsapp } from "ionicons/icons";
import { useHistory, useParams } from "react-router";
import QRCode from 'qrcode'
import { postRequest } from "../../service/axios-api";
import { IUser } from "../home/HomePage";
import useStorage from "../../hooks/useStorage";

const TenantsPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    useHideIonTabBar()
    console.log(id, 'check id here tenant')

    const { StorageAccessToken, StorageHeader, setStorageHeader} = useStorage
    const history = useHistory();
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [tenant, setTenant] = useState<Object | any>({})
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


    const getTenants = async (token: string) => {
        if (token != '') {
            try {
                const data = {
                    access_token: token,
                }
                const res = await postRequest(`/shops/${id}`, data)
                console.log(res)
                if (res) {
                    setTenant(res?.data?.result)
                }
            } catch (err: any) {
                console.log(err, 'check error')
            }
        }
        setIsLoading(false)
    }


    useIonViewWillEnter(async () => {
        const storageHeader = await StorageHeader();
        if (storageHeader) {
            setHeaderSrc(storageHeader);
        }
        const token = await StorageAccessToken();
        getTenants(token);
        getHeaderSrc(token);
    });

    return (
        <IonPage>
            <IonHeader className="">
                <IonGrid style={{ paddingTop: "40px", ...(headerSrc ? { backgroundImage: `url(data:image/jpeg;base64,${headerSrc})` } : {}) }} className="ion-page-header-xs" >
                    <IonBackButton
                        color="light"
                        className="ion-position-absolute ion-mx-3"
                        text=""
                    />
                    <IonRow className="ion-justify-content-center ion-align-items-center">
                        <h1 style={{ margin: "0", lineHeight: 1 }} className="ion-text-light">
                            <IonText className="ion-text-uppercase ion-text-3xl ion-font-semibold">
                                Tenants
                            </IonText>
                        </h1>
                    </IonRow>
                </IonGrid>
            </IonHeader>
            <IonContent fullscreen className="ion-padding-horizontal ion-apps-bg">
                {/* https://res.cloudinary.com/dyqsjhine/image/upload/v1692088601/megamall/logo-megamall.png */}
                <IonGrid className="ion-my-4">
                    <IonImg
                        src={`data:image/jpeg;base64,${tenant?.image}`}
                        alt={`${tenant?.name} Image`}
                        className="ion-w-full"
                        onIonImgDidLoad={(e: any) => e.target.classList.add('show')}
                    />
                    <IonRow className="ion-margin-vertical">
                        {/* <IonBackButton>Hello</IonBackButton> */}
                        <h1 style={{ margin: "0", lineHeight: 1 }}>
                            <IonText className="ion-text-uppercase ion-text-2xl ion-font-semibold">
                                {tenant.name}
                            </IonText>
                        </h1>
                    </IonRow>
                    <hr color="light" className="ion-w-full" />
                    <IonRow className="ion-align-items-center">
                        <IonCol size="1.5">
                            <IonIcon
                                icon={call}
                                className="ion-icon"
                                size="large"
                                color="primary"
                            />
                        </IonCol>
                        <IonCol>
                            {tenant?.phone}
                        </IonCol>
                    </IonRow>
                    <IonRow className="ion-align-items-center">
                        <IonCol size="1.5">
                            <IonIcon
                                icon={location}
                                className="ion-icon"
                                size="large"
                                color="primary"
                            />
                        </IonCol>
                        <IonCol>
                            {tenant?.location}
                        </IonCol>
                    </IonRow>
                    <IonRow className="ion-align-items-center">
                        <IonCol size="1.5">
                            <IonIcon
                                icon={logoInstagram}
                                className="ion-icon"
                                size="large"
                                color="primary"
                            />
                        </IonCol>
                        <IonCol>
                            {tenant?.instagram}
                        </IonCol>
                    </IonRow>
                    <IonRow className="ion-align-items-center">
                        <IonCol size="1.5">
                            <IonIcon
                                icon={logoWhatsapp}
                                className="ion-icon"
                                size="large"
                                color="primary"
                            />
                        </IonCol>
                        <IonCol>
                            {tenant?.whatsapp}
                        </IonCol>
                    </IonRow>
                    <hr color="light" className="ion-w-full" />
                    <IonText className="ion-text-start">
                        <div dangerouslySetInnerHTML={{ __html: tenant?.description }}></div>
                    </IonText>
                </IonGrid>
            </IonContent>
        </IonPage>
    );
};

export default TenantsPage;
