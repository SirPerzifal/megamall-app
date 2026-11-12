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
import "./NotificationPage.css";
import { SyntheticEvent, useState } from "react";
import useHideIonTabBar from "../../hooks/UserHideIonTabBar";
import { arrowBackCircleOutline, chevronBackOutline, mailOpenOutline, mailOutline, mailUnread, mailUnreadOutline } from "ionicons/icons";
import { postRequest } from "../../service/axios-api";
import useStorage from "../../hooks/useStorage";

interface INotification {
    id: number | null
    message: string
    type: string
    since: string
    is_read: boolean
}

const NotificationPage: React.FC = () => {
    useHideIonTabBar();
    const { StorageAccessToken, StorageUser } = useStorage
    const [notifications, setNotifications] = useState<Array<INotification>>([])
    const [isLoading, setIsLoading] = useState<boolean>(false)

    const getNotification = async (token: string, uid: number) => {
        if (!token || uid == null) {
            setNotifications([])
            return
        }
        try {
            const data = {
                access_token: token,
                uid: uid
            }
            const res = await postRequest('/notifications', data)
            const list = res?.data?.result?.data
            setNotifications(Array.isArray(list) ? list : [])
        } catch (err: any) {
            console.log(err)
            setNotifications([])
        } finally {
            setIsLoading(false)
        }
    }

    useIonViewWillEnter(async () => {
        setIsLoading(true)

        const token = await StorageAccessToken()
        const uid = await StorageUser()
        await getNotification(token, uid)
    });

    return (
        <IonPage>
            <IonContent fullscreen className="ion-padding-horizontal ion-apps-bg">
                {/* https://res.cloudinary.com/dyqsjhine/image/upload/v1692088601/megamall/logo-megamall.png */}
                <IonGrid style={{ marginTop: "40px" }}>
                    <IonBackButton
                        color="dark"
                        className="ion-position-absolute ion-mx-3"
                        text=""
                        defaultHref="/home"
                    />
                    <IonRow className="ion-justify-content-center ion-align-items-center">
                        <h1 style={{ margin: "0", lineHeight: 1 }}>
                            <IonText className="ion-text-uppercase ion-text-4xl ion-font-semibold">
                                notifikasi
                            </IonText>
                        </h1>
                    </IonRow>
                    <IonRow className="ion-mt-10 ion-margin-bottom ion-w-full">
                        <IonList lines="none" className="ion-w-full">
                            {notifications && notifications.map((value, index) => {
                                return (
                                    <IonItem key={index} className={`ion-w-full ion-border ion-margin-vertical ion-no-padding ion-rounded-xl ${!value.is_read && 'ion-unread-notification'}`} detail={false} routerDirection="forward" routerLink={`/home/notifications/${value.id}`}>
                                        <IonRow className="ion-align-items-center ion-justify-content-between ion-w-full ion-py-2">
                                            <IonCol size="2" className="ion-text-center">
                                                {
                                                    value.is_read
                                                        ?
                                                        (
                                                            <IonIcon
                                                                icon={mailOpenOutline}
                                                                className="ion-icon"
                                                                size="large"
                                                                color="dark"
                                                            />
                                                        )
                                                        :
                                                        (
                                                            <svg xmlns="http://www.w3.org/2000/svg" width="35" height="35" viewBox="0 0 35 35" fill="none">
                                                                <path d="M21.8752 6.5592H6.01579C5.29059 6.5592 4.59509 6.84729 4.0823 7.36008C3.5695 7.87288 3.28142 8.56838 3.28142 9.29358V25.6998C3.28142 26.425 3.5695 27.1205 4.0823 27.6333C4.59509 28.1461 5.29059 28.4342 6.01579 28.4342H28.8977C29.6229 28.4342 30.3184 28.1461 30.8312 27.6333C31.344 27.1205 31.6321 26.425 31.6321 25.6998V16.3346" stroke="#353535" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                                                <path d="M7.65637 10.9368L17.5001 18.5931L23.4474 14.1039" stroke="#353535" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                                                <path d="M29.5278 12.0237C31.3381 12.0237 32.8057 10.5562 32.8057 8.74591C32.8057 6.93561 31.3381 5.46808 29.5278 5.46808C27.7175 5.46808 26.25 6.93561 26.25 8.74591C26.25 10.5562 27.7175 12.0237 29.5278 12.0237Z" fill="#FF0000" />
                                                                <path d="M29.5313 13.1201C28.6667 13.1201 27.8215 12.8637 27.1026 12.3834C26.3837 11.903 25.8233 11.2203 25.4925 10.4215C25.1616 9.62267 25.075 8.74369 25.2437 7.89568C25.4124 7.04768 25.8287 6.26874 26.4401 5.65736C27.0515 5.04598 27.8304 4.62963 28.6784 4.46095C29.5264 4.29228 30.4054 4.37885 31.2042 4.70972C32.003 5.0406 32.6858 5.60091 33.1661 6.31982C33.6465 7.03872 33.9029 7.88392 33.9029 8.74854C33.902 9.90767 33.4411 11.0191 32.6215 11.8387C31.8018 12.6583 30.6904 13.1192 29.5313 13.1201ZM29.5313 6.56445C29.0985 6.56378 28.6752 6.6915 28.315 6.93145C27.9549 7.17141 27.674 7.51281 27.5079 7.91246C27.3418 8.31212 27.298 8.75206 27.382 9.17662C27.466 9.60117 27.6741 9.99127 27.9799 10.2975C28.2857 10.6038 28.6754 10.8125 29.0998 10.8972C29.5243 10.9819 29.9643 10.9387 30.3642 10.7733C30.7641 10.6078 31.1059 10.3274 31.3465 9.96762C31.587 9.60781 31.7154 9.18475 31.7154 8.75196C31.7154 8.17239 31.4854 7.6165 31.0759 7.20637C30.6664 6.79623 30.1109 6.56536 29.5313 6.56445Z" fill="#FF0000" />
                                                            </svg>
                                                        )
                                                }
                                            </IonCol>
                                            <IonCol size="10">
                                                <h1 style={{ margin: "0", lineHeight: 1 }}>
                                                    <IonText className="ion-text-uppercase ion-text-xl ion-font-bold">{value.type}</IonText>
                                                </h1>
                                                <p style={{ margin: "0", lineHeight: 1}} className="ion-truncate">
                                                    {value.message}
                                                </p>
                                                <p style={{ margin: "0" }}>
                                                    <IonText className="ion-text-gray ion-text-xs">{value.since}</IonText>
                                                </p>
                                            </IonCol>
                                        </IonRow>
                                    </IonItem>
                                )
                            })}
                        </IonList>
                    </IonRow>
                </IonGrid>
            </IonContent>
        </IonPage>
    );
};

export default NotificationPage;
