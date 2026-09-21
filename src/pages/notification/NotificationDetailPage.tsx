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
import "./NotificationDetailPage.css";
import { SyntheticEvent, useState } from "react";
import useHideIonTabBar from "../../hooks/UserHideIonTabBar";
import { arrowBackCircleOutline, chevronBackOutline, mailOpenOutline, mailOutline, mailUnread, mailUnreadOutline } from "ionicons/icons";
import { postRequest, putRequest } from "../../service/axios-api";
import useStorage from "../../hooks/useStorage";
import { RouteComponentProps } from "react-router";
import { useParams } from 'react-router';

interface INotification {
    id: number | null
    message: string
    notif_message: string
    type: string
    is_read: boolean
    since: string
}

const NotificationDetailPage: React.FC = () => {
    useHideIonTabBar();
    const { id } = useParams<{ id: string }>();

    const { StorageAccessToken, StorageUser } = useStorage
    const [notification, setNotification] = useState<INotification>({
        id: null,
        message: "",
        notif_message: "",
        type: "",
        is_read: false,
        since: ""
    })
    const [isLoading, setIsLoading] = useState<boolean>(false)

    const getNotificationDetail = async (token: string, uid: number) => {
        try {
            const data = {
                access_token: token,
                uid: uid
            }
            const res = await postRequest(`/notifications/${id}`, data)

            setNotification(res?.data?.result)
        } catch (err: any) {
            console.log(err)
        }
    }

    const readNotification = async (token: string, notificationId: string) => {
        try {
            const data = {
                access_token: token,
                notification_id: notificationId
            }
            const res = await postRequest(`/read-notification`, data)
        } catch (err: any) {
            console.log(err)
        }
    }

    useIonViewWillEnter(async () => {
        setIsLoading(true)

        const token = await StorageAccessToken()
        const uid = await StorageUser()
        getNotificationDetail(token, uid)
        readNotification(token, id)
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
                        defaultHref="/home/notifications"
                    />
                    <IonRow className="ion-justify-content-center ion-align-items-center">
                        <h1 style={{ margin: "0", lineHeight: 1 }}>
                            <IonText className="ion-text-uppercase ion-text-2xl ion-font-semibold">
                                {notification.type}
                            </IonText>
                        </h1>
                    </IonRow>
                    <IonRow className="ion-mt-10 ion-text-gray ion-text-sm">
                        {notification.since}
                    </IonRow>
                    <IonRow className="ion-margin-bottom ion-w-full">
                        {notification.notif_message}
                    </IonRow>
                </IonGrid>
            </IonContent>
        </IonPage>
    );
};

export default NotificationDetailPage;
