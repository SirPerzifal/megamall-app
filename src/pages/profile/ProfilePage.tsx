import {
  IonAlert,
  IonBadge,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCol,
  IonContent,
  IonHeader,
  IonIcon,
  IonImg,
  IonItem,
  IonList,
  IonPage,
  IonRow,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
  useIonRouter,
  useIonViewWillEnter,
} from "@ionic/react";
import {
  bagHandle,
  book,
  cash,
  gift,
  logOut,
  person,
  trashOutline,
} from "ionicons/icons";
import ProfileCard from "../../components/ProfileCard/ProfileCard";
import "./ProfilePage.css";
import { setBottomNavigationVisible } from "../../components/KeyboardFabController";
import { useState } from "react";
import useStorage from "../../hooks/useStorage";
import { IUser } from "../home/HomePage";
import { postRequest, WEB_BASE_URL } from "../../service/axios-api";
import { useAuth } from "../../hooks/useAuth";

const ProfilePage: React.FC = () => {
  const { StorageAccessToken, StorageUser, StorageHeader, setStorageHeader, StorageUserData, setStorageUserData, clearStorage } = useStorage
  const { logout } = useAuth();
  const ionRouter = useIonRouter();

  const [handlerMessage, setHandlerMessage] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [user, setUser] = useState<IUser>({
    name: "",
    email: "",
    phone_no: "",
    birth_date: "",
    citizenship: "",
    gender: "",
    address: "",
    religion: "",
    marital_status: "",
    member: "",
    qr_code: "",
    points: null,
    points_validity: "",
    is_unread_notification: false
  })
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
  }

  const handleLogout = async () => {
    setIsLoading(true)
    try {
      // clearStorage + logout(uid=null) unmounts MainTabs entirely → fresh Login shell
      await clearStorage()
      await logout()
      ionRouter.push("/login", "root", "replace")
    } catch (err: any) {
      console.log(err, "check error logout")
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteAccount = async () => {
    const [token, uid] = await Promise.all([
      StorageAccessToken(),
      StorageUser(),
    ]);
    const params = new URLSearchParams();
    if (uid) params.set("uid", String(uid));
    if (token) params.set("access_token", String(token));
    const url = `${WEB_BASE_URL}/delete-account?${params.toString()}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const getUser = async (token: string, uid: number) => {
    if (token != '' && uid != null) {
      try {
        const data = {
          access_token: token,
          uid: uid
        }
        const res = await postRequest('/user', data)
        const result = res?.data?.result
        setUser({ ...result, member: result?.member || 'Green Member' })
        setStorageUserData({ ...result, member: result?.member || 'Green Member' })
      } catch (err: any) {
        console.log(err, 'check error')
      }
    }
    setIsLoading(false)
  }

  useIonViewWillEnter(async () => {
    setBottomNavigationVisible(true);
    const user = await StorageUserData()
    // const banner = await StorageHomeBanner()
    const token = await StorageAccessToken()
    const uid = await StorageUser()
    const storageHeader = await StorageHeader()

    if (storageHeader) {
      setHeaderSrc(storageHeader)
    }

    if (user === null) {
      setIsLoading(true)
      await getUser(token, uid)
    } else {
      setUser(user)
    }
    getHeaderSrc(token)
  });

  return (
    <IonPage>
      <IonHeader className="ion-header">
        <IonRow
          class="ion-page-header ion-justify-content-center ion-align-items-start"
          style={{
            ...(headerSrc ? { backgroundImage: `url(data:image/jpeg;base64,${headerSrc})` } : {}),
            height: "calc(180px + env(safe-area-inset-top, 0px))",
            paddingTop: "calc(env(safe-area-inset-top, 20px) + 8px)",
          }}
        >
          <IonText className="ion-text-uppercase ion-font-bold ion-text-2xl ion-margin-horizontal ion-text-light">
            profile menu
          </IonText>
        </IonRow>
        <ProfileCard page="profile" user={user} isLoading={isLoading} />
      </IonHeader>
      <IonContent>
        <IonList
          className="ion-profile-menu-list ion-margin-horizontal"
          lines="none"
          mode="ios"
        >
          <IonItem
            className="ion-margin-vertical ion-item-link ion-rounded-lg"
            routerLink="/profile/point-history"
            routerDirection="forward"
            button
          // detailIcon={play}
          >
            <IonRow className="ion-align-items-center ion-gap-3">
              <IonIcon
                icon={bagHandle}
                className="ion-icon ion-font-bold"
                style={{ fontSize: "24px" }}
              />
              <IonText className="ion-text-uppercase ion-font-medium">history point</IonText>
            </IonRow>
          </IonItem>

          <IonItem
            className="ion-margin-vertical ion-item-link ion-rounded-lg"
            routerLink="/profile/coupon"
            routerDirection="forward"
            button
          // detailIcon={play}
          >
            <IonRow className="ion-align-items-center ion-gap-3">
              <IonIcon
                icon={cash}
                className="ion-icon ion-font-bold"
                style={{ fontSize: "24px" }}
              />
              <IonText className="ion-text-uppercase ion-font-medium">Coupon</IonText>
            </IonRow>
          </IonItem>

          <IonItem
            className="ion-margin-vertical ion-item-link ion-rounded-lg"
            routerLink="/profile/detail"
            routerDirection="forward"
            button
          // detailIcon={play}
          >
            <IonRow className="ion-align-items-center ion-gap-3">
              <IonIcon
                icon={person}
                className="ion-icon ion-font-bold"
                style={{ fontSize: "24px" }}
              />
              <IonText className="ion-text-uppercase ion-font-medium">info profile</IonText>
            </IonRow>
          </IonItem>

          {/* <IonItem
            className="ion-margin-vertical ion-item-link ion-rounded-lg"
            routerLink="/profile/lucky-draw"
            routerDirection="forward"
            button
          // detailIcon={play}
          >
            <IonRow className="ion-align-items-center ion-gap-3">
              <IonIcon
                icon={gift}
                className="ion-icon ion-font-bold"
                style={{ fontSize: "24px" }}
              />
              <IonText className="ion-text-uppercase ion-font-medium">my lucky draw</IonText>
            </IonRow>
          </IonItem> */}

          {/* <IonItem
            className="ion-margin-vertical ion-item-link ion-rounded-lg"
            routerLink="/profile/terms"
            routerDirection="forward"
            button
          >
            <IonRow className="ion-align-items-center ion-gap-3">
              <IonIcon
                icon={book}
                className="ion-icon ion-font-bold"
                style={{ fontSize: "24px" }}
              />
              <IonText className="ion-text-uppercase ion-font-medium">
                syarat dan ketentuan
              </IonText>
            </IonRow>
          </IonItem> */}

          <IonItem
            className="ion-margin-vertical ion-item-link ion-rounded-lg"
            button
            detail={false}
            onClick={handleDeleteAccount}
          >
            <IonRow className="ion-align-items-center ion-gap-3">
              <IonIcon
                icon={trashOutline}
                className="ion-icon ion-font-bold"
                style={{ fontSize: "24px", color: "#dc2626" }}
              />
              <IonText className="ion-text-uppercase ion-font-medium" style={{ color: "#dc2626" }}>
                delete account
              </IonText>
            </IonRow>
          </IonItem>

          <IonItem
            className="ion-margin-vertical ion-item-link ion-rounded-lg"
            // routerLink="/login"
            // routerDirection="root"
            button
            detail={false}
            id="present-alert"
          // detailIcon={play}
          >
            <IonRow className="ion-align-items-center ion-gap-3">
              <IonIcon
                icon={logOut}
                className="ion-icon ion-font-bold"
                style={{ fontSize: "28px" }}
              />
              <IonText className="ion-text-uppercase ion-font-medium">
                log out
              </IonText>
            </IonRow>
          </IonItem>
        </IonList>
        <IonAlert
          header="Log out from your account?"
          trigger="present-alert"
          buttons={[
            {
              text: 'Cancel',
              role: 'cancel',
              handler: () => {
                setHandlerMessage('Alert canceled');
              },
            },
            {
              text: 'Log out',
              role: 'confirm',
              handler: () => {
                handleLogout()
              },
            },
          ]}
        ></IonAlert>
      </IonContent>
    </IonPage>
  );
};

export default ProfilePage;
