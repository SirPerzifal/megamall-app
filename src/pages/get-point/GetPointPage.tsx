import {
  IonBackButton,
  IonButton,
  IonCheckbox,
  IonContent,
  IonFooter,
  IonGrid,
  IonHeader,
  IonIcon,
  IonImg,
  IonInput,
  IonPage,
  IonRouterLink,
  IonRow,
  IonText,
  IonTitle,
  IonToolbar,
  useIonViewWillEnter,
} from "@ionic/react";
import "./GetPointPage.css";
import { SyntheticEvent, useState } from "react";
import useHideIonTabBar from "../../hooks/UserHideIonTabBar";
import { arrowBackCircleOutline, chevronBackOutline } from "ionicons/icons";
import { useHistory } from "react-router";
import QRCode from 'qrcode'
import { postRequest } from "../../service/axios-api";
import { IUser } from "../home/HomePage";
import useStorage from "../../hooks/useStorage";

const GetPointPage: React.FC = () => {
  const { StorageAccessToken, StorageUser, StorageUserData, setStorageUserData, setStorageUserQr, StorageUserQr } = useStorage
  const history = useHistory();
  const [isLoading, setIsLoading] = useState<boolean>(false);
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
  const [qrSource, setQrSource] = useState<string>('')

  const handleRegister = (e: SyntheticEvent) => {
    e.preventDefault();
    history.push("/login");
  };

  const generateQR = async (text: string) => {
    try {
      const res = await QRCode.toDataURL(text)
      setQrSource(res)
      setStorageUserQr(res)

    } catch (err) {
      console.error(err)
    }
  }

  const getUser = async (token: string, uid: number | string | null): Promise<IUser | null> => {
    if (token && uid != null && uid !== '') {
      try {
        const data = {
          access_token: token,
          uid: uid
        }
        const res = await postRequest('/user', data)
        const result = res?.data?.result
        if (result) {
          const nextUser = { ...result, member: result?.member || 'Green Member' }
          setUser(nextUser)
          setStorageUserData(nextUser)
          return nextUser
        }
      } catch (err: any) {
        console.log(err, 'check error')
      }
    }
    setIsLoading(false)
    return null
  }

  useIonViewWillEnter(async () => {
    const cachedUser = await StorageUserData()
    const userQr = await StorageUserQr()

    const token = await StorageAccessToken()
    const uid = await StorageUser()

    let resolvedUser = cachedUser
    if (!cachedUser || !cachedUser.qr_code) {
      setIsLoading(true)
      resolvedUser = await getUser(token, uid)
      setIsLoading(false)
    } else {
      setUser(cachedUser)
    }

    if (userQr) {
      setQrSource(userQr)
    } else if (resolvedUser?.qr_code) {
      await generateQR(resolvedUser.qr_code)
    }
  });

  return (
    <IonPage>
      <IonContent fullscreen className="ion-padding-horizontal ion-apps-bg">
        {/* https://res.cloudinary.com/dyqsjhine/image/upload/v1692088601/megamall/logo-megamall.png */}
        <IonGrid style={{ marginTop: "40px" }}>
          <IonRouterLink
            color="dark"
            routerLink="/home"
            routerDirection="back"
            style={{ float: "left" }}
            className="ion-position-absolute"
          >
            <IonIcon
              aria-hidden="true"
              icon={chevronBackOutline}
              size="large"
            />
          </IonRouterLink>
          <IonRow className="ion-justify-content-center ion-margin-bottom ion-h-20">
            {/* <IonBackButton>Hello</IonBackButton> */}
            <h1 style={{ margin: "0", lineHeight: 1 }}>
              <IonText className="ion-text-uppercase ion-text-2xl ion-font-semibold">
                get point
              </IonText>
            </h1>
          </IonRow>
          <IonRow className="ion-justify-content-center ion-margin-vertical">
            <IonText
              className="ion-text-lg ion-text-center ion-text-uppercase ion-font-bold"
              style={{ letterSpacing: "0.8px" }}
            >
              scan this code to get point
            </IonText>
          </IonRow>
          <IonRow className="ion-my-5 ion-justify-content-center">
            <IonImg
              src={qrSource}
              alt="QR Code"
              className="ion-w-1-3 ion-h-full"
              onIonImgDidLoad={(e: any) => e.target.classList.add('show')}
            />
          </IonRow>
          <IonRow className="ion-justify-content-center ion-my-8">
            <IonText
              className="ion-text-2xl ion-text-center ion-text-uppercase ion-font-bold ion-w-full"
              style={{ letterSpacing: "1px" }}
            >
              {user.name}
            </IonText>
            <IonText className="ion-text-md ion-text-center ion-text-uppercase">
              {user.phone_no}
            </IonText>
          </IonRow>
          <IonRow className="ion-justify-content-center ion-mt-4 ion-mx-6">
            <IonText
              className="ion-text-xl ion-text-center"
              style={{ color: "#878787" }}
            >
              "Scan dan Poinmu Menunggu di Balik QR ini !!!"
            </IonText>
          </IonRow>
        </IonGrid>
      </IonContent>
    </IonPage>
  );
};

export default GetPointPage;
