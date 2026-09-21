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
  useIonViewWillEnter,
} from "@ionic/react";
import ExploreContainer from "../../components/ExploreContainer";
import {
  bagHandle,
  bagHandleOutline,
  book,
  bookOutline,
  cash,
  gift,
  giftOutline,
  logOut,
  logOutOutline,
  mailUnread,
  person,
  personOutline,
  play,
  playOutline,
} from "ionicons/icons";
import ProfileCard from "../../components/ProfileCard/ProfileCard";
import "./ProfilePage.css";
import { BaseSyntheticEvent, SyntheticEvent, useState } from "react";
import { useHistory } from "react-router";
import useStorage from "../../hooks/useStorage";
import { IUser } from "../home/HomePage";
import { postRequest } from "../../service/axios-api";
import AccessToken from "../../hooks/useAccessToken";
import { useAuth } from "../../hooks/useAuth";

const ProfilePage: React.FC = () => {
  const { StorageAccessToken, StorageUser, StorageHeader, setStorageHeader, StorageUserData, setStorageUserData, clearStorage, checkStorage } = useStorage
  const { logout } = useAuth();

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

  const getHeaderSrc = async (token: string) => {
    if (token != '') {
      try {
        const data = {
          access_token: token
        }
        const res = await postRequest('/main-banner', data)
        setHeaderSrc(res?.data?.result?.banner)
        if (res?.data?.result?.banner) {
          setStorageHeader(res?.data?.result?.banner)
        }
      } catch (err: any) {
        console.log(err)
      }
    }
  }

  const history = useHistory();
  const handleLogout = async () => {
    setIsLoading(true)
    const token = await StorageAccessToken()
    const uid = await StorageUser()
    logoutCall(token, uid)
    logout()

    // history.push("/login");
  }

  const logoutCall = async (token: string, uid: number) => {
    if (token != '' && uid != null) {
      try {
        await clearStorage()
        const data = {
          access_token: token,
          uid: uid
        }
        // const res = await postRequest('/logout', data)
        // const result = res?.data?.result
        // clearStorage()
      } catch (err: any) {
        console.log(err, 'check error')
      }
    }
    setIsLoading(false)
  }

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
    const user = await StorageUserData()
    // const banner = await StorageHomeBanner()
    const token = await StorageAccessToken()
    const uid = await StorageUser()
    const storageHeader = await StorageHeader()

    if (user === null) {
      setIsLoading(true)
      await getUser(token, uid)
    } else {
      setUser(user)
    }
    if (storageHeader === null) {
      getHeaderSrc(token)
    } else {
      setHeaderSrc(storageHeader)
    }
  });

  return (
    <IonPage>
      <IonHeader className="ion-header">
        <IonRow class="ion-page-header ion-justify-content-center ion-align-items-start" style={{ backgroundImage: `url(data:/image/jpeg;base64,${headerSrc})` }}>
          <IonText className="ion-text-uppercase ion-font-bold ion-text-2xl ion-margin-horizontal ion-mt-10 ion-text-light">
            profile menu
          </IonText>
        </IonRow>
        <ProfileCard page="profile" user={user} isLoading={isLoading} />
      </IonHeader>
      <IonContent>
        <IonList
          className="ion-mt-24 ion-margin-horizontal"
          lines="none"
          mode="ios"
        >
          {/* <IonItem></IonItem> */}
          <div className="ion-mt-16"></div>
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
