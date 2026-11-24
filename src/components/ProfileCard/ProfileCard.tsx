import {
  IonAvatar,
  IonBadge,
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCol,
  IonContent,
  IonIcon,
  IonImg,
  IonItem,
  IonLabel,
  IonList,
  IonModal,
  IonProgressBar,
  IonRow,
  IonSearchbar,
  IonSkeletonText,
  IonText,
  useIonViewWillEnter,
} from "@ionic/react";
import "./ProfileCard.css";
import {
  qrCodeOutline,
  refreshCircleOutline,
  refreshOutline,
} from "ionicons/icons";
import { useRef, useState } from "react";
import DirectorySkeleton from "../SkeletonLoad/DirectorySkeleton";
import QrSkeleton from "../SkeletonLoad/QrSkeleton";
import { IUser } from "../../pages/home/HomePage";
import QRCode from 'qrcode'
import useStorage from "../../hooks/useStorage";
import { Camera, CameraResultType } from '@capacitor/camera';
import { postRequest } from "../../service/axios-api";

interface ProfileCardProps {
  page?: string;
  user: IUser;
  isLoading: boolean;
}

const ProfileCard: React.FC<ProfileCardProps> = ({ page, user, isLoading }) => {
  const { StorageAccessToken, StorageUser, StorageUserData, setStorageUserData, setStorageUserQr, StorageUserQr } = useStorage
  const modal = useRef<HTMLIonModalElement>(null);
  const [isRefresh, setIsRefresh] = useState<boolean>(true)
  const [qrSource, setQrSource] = useState<string>('')
  const [imageSrc, setImageSrc] = useState<string | undefined>('')
  const [accessToken, setAccessToken] = useState<string>('')
  const [userId, setUserId] = useState<string>('')

  const handleQrRefresh = () => {
    setIsRefresh(false)
    setTimeout(async () => {
      // Any calls to load data go here
      // event?.target?.nextSibling?.classList.add("ion-h-20")
      const user = await StorageUserData()
      const userQr = await StorageUserQr()

      if (userQr === null) {
        await generateQR(user.qr_code)
      } else {
        setQrSource(userQr)
      }
      setIsRefresh(true)
    }, 2000);
  }

  const generateQR = async (text: string) => {
    try {
      const res = await QRCode.toDataURL(text)
      setQrSource(res)
      setStorageUserQr(res)

    } catch (err) {
      console.error(err)
    }
  }

  const handleProfileimage = async () => {
    const image = await Camera.getPhoto({
      quality: 90,
      allowEditing: true,
      resultType: CameraResultType.Base64
    });

    // image.webPath will contain a path that can be set as an image src.
    // You can access the original file using image.path, which can be
    // passed to the Filesystem API to read the raw data of the image,
    // if desired (or pass resultType: CameraResultType.Base64 to getPhoto)
    console.log(image, 'check image here')
    var imageUrl = image.base64String;

    // Can be set to the src of an image now
    // imageElement.src = imageUrl;
    setImageSrc(imageUrl)
    updateProfile(imageUrl)
  }

  const updateProfile = async (imageUri: string | undefined) => {
    if (accessToken != '' && userId != null && imageUri !== undefined) {
      try {
        const data = {
          access_token: accessToken,
          uid: userId,
          image: imageUri
        }
        const res = await postRequest('/update-profile-image', data)
      } catch (err) {
        console.log(err)
      }
    }

  }

  useIonViewWillEnter(async () => {
    const user = await StorageUserData()
    const userQr = await StorageUserQr()

    const token = await StorageAccessToken()
    const storageUid = await StorageUser()

    setAccessToken(token)
    setUserId(storageUid)

    if (userQr === null) {
      await generateQR(user.qr_code)
    } else {
      setQrSource(userQr)
    }
  });

  return (
    <IonCard className={`ion-membership-card ${page ? `ion-${page}-membership-card` : ""}`}>
      <IonRow className="ion-align-items-center">
        <IonCol size="3" className="ion-text-center" onClick={handleProfileimage}>
          {(imageSrc !== '' && imageSrc !== undefined) || user.image ? (
            <IonImg
              // src="https://res.cloudinary.com/dyqsjhine/image/upload/v1692273375/megamall/kfc-img.png"
              // src={`data:image/jpeg;base64,${imageSrc}`}
              src={user.image ? `data:image/jpeg;base64,${user.image}` : `data:image/jpeg;base64,${imageSrc}`}
              alt={`Profile Image`}
              style={{ paddingLeft: "10px"}}
              className="ion-profile-image"
              onIonImgDidLoad={(e: any) => e.target.classList.add('show')}
            />
          ) : (
            <div style={{ paddingRight: "10px" }}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="114"
                height="114"
                viewBox="0 0 114 114"
                fill="none"
              >
                <path
                  d="M56.9997 10.7085C31.4633 10.7085 10.6873 31.4845 10.6873 57.021C10.6873 82.5574 31.4633 103.333 56.9997 103.333C82.5362 103.333 103.312 82.5574 103.312 57.021C103.312 31.4845 82.5362 10.7085 56.9997 10.7085ZM45.818 36.7192C48.639 33.7289 52.609 32.0835 56.9997 32.0835C61.3905 32.0835 65.3249 33.74 68.1571 36.7459C71.0271 39.7918 72.4231 43.8842 72.0936 48.2839C71.4346 57.021 64.6658 64.146 56.9997 64.146C49.3337 64.146 42.5516 57.021 41.9059 48.2817C41.5786 43.8464 42.9724 39.7406 45.818 36.7192ZM56.9997 96.2085C51.7684 96.2119 46.5896 95.1648 41.7704 93.1293C36.9513 91.0938 32.59 88.1113 28.9451 84.3587C31.0326 81.3817 33.6924 78.8505 36.7692 76.9131C42.4447 73.2749 49.6276 71.271 56.9997 71.271C64.3719 71.271 71.5548 73.2749 77.2236 76.9131C80.3029 78.8496 82.9651 81.3809 85.0544 84.3587C81.4099 88.1117 77.0486 91.0945 72.2294 93.13C67.4102 95.1656 62.2312 96.2124 56.9997 96.2085Z"
                  fill="#3AAE58"
                />
              </svg>
            </div>
          )}
        </IonCol>
        <IonCol size="9">
          <IonCardHeader style={{ paddingInline: imageSrc !== '' ? "10px" : "20px" }} className="ion-pb-1">
            {user.phone_no && !isLoading ? (
              <IonCardSubtitle className="ion-text-sm ion-font-normal">
                {user.phone_no}
              </IonCardSubtitle>
            ) : (
              <IonSkeletonText animated={true} className="ion-h-4 ion-w-1-2 ion-rounded-md"></IonSkeletonText>
            )}

            <IonRow className="ion-justify-content-between">
              {user.name && !isLoading ? (
                <IonCardTitle className="ion-text-lg ion-font-bold">
                  {user.name}
                </IonCardTitle>
              ) : (
                <IonSkeletonText animated={true} className="ion-h-6 ion-w-1-3 ion-rounded-md"></IonSkeletonText>
              )}
            </IonRow>
          </IonCardHeader>
          <IonCardContent style={{ paddingBottom: 0, paddingInline: imageSrc !== '' ? "10px" : "20px" }}>
            <IonRow className="ion-align-items-end ion-justify-content-between">
              <div className="">
                <h1 style={{ lineHeight: "1px", margin: "0" }}>
                  {(user.points || user.points == 0) && !isLoading ? (
                    <IonText className="ion-text-lg">
                      {user.points} <span className="ion-text-sm">Point</span>
                    </IonText>
                  ) : (
                    <IonSkeletonText animated={true} className="ion-h-4 ion-w-20 ion-rounded-md"></IonSkeletonText>
                  )}

                </h1>
                <h5 style={{ lineHeight: "1px" }}>
                  {user.points_validity && !isLoading ? (
                    <IonText color="danger" style={{ fontSize: "8px" }}>
                      Berlaku hingga {user.points_validity}
                    </IonText>
                  ) : (
                    <IonSkeletonText animated={true} className="ion-h-4 ion-w-32 ion-rounded-md"></IonSkeletonText>
                  )}

                </h5>
              </div>
              <div className="ion-text-end">
                {user.member && !isLoading ? (
                  <IonBadge
                    class="ion-padding-horizontal ion-membership-card-badge"
                    color=""
                    style={{
                      paddingTop: "8px",
                      paddingBottom: "8px",
                      borderRadius: "24px",
                      fontSize: "8px",
                    }}
                  >
                    {user.member}
                  </IonBadge>
                ) : (
                  <IonSkeletonText animated={true} className="ion-h-6 ion-w-20 ion-rounded-md"></IonSkeletonText>
                )}

              </div>
              {/* <IonCol size="12">
                <IonProgressBar value={0.30} className="ion-padding-start"></IonProgressBar>
              </IonCol> */}
            </IonRow>
          </IonCardContent>
        </IonCol>
        <IonRow className="ion-justify-content-center ion-w-full ion-margin-bottom ion-mb-4">
          {user.qr_code && !isLoading ? (
            <>
              <IonButton
                id={`open-${page}-qr-modal`}
                expand="block"
                color="none"
                size="small"
                className="ion-w-1-3"
                mode="ios"
              >
                <IonBadge
                  class="ion-padding-horizontal ion-text-uppercase ion-align-items-center ion-membership-card-badge ion-flex ion-justify-content-center ion-align-items-center ion-gap-3 ion-w-full"
                  color="light"
                  style={{
                    paddingTop: "6px",
                    paddingBottom: "6px",
                    borderRadius: "24px",
                    fontSize: "12px",
                  }}
                >
                  tap untuk melihat qr
                  <IonIcon
                    icon={qrCodeOutline}
                    className="ion-icon"
                    size="large"
                    color="light"
                  />
                </IonBadge>
              </IonButton>
              <IonModal
                ref={modal}
                trigger={`open-${page}-qr-modal`}
                initialBreakpoint={0.55}
                breakpoints={[0, 0.52, 1]}
              >
                <IonContent className="ion-padding">
                  <IonRow className="ion-justify-content-center ion-margin-horizontal ion-mt-4">
                    <IonText className="ion-font-light ion-text-uppercase ion-text-xs ion-text-gray">
                      ketuk dimana saja untuk menutupnya
                    </IonText>
                  </IonRow>
                  <IonRow className="ion-justify-content-center">
                    {isRefresh ? (
                      <IonImg
                        // src="https://res.cloudinary.com/dyqsjhine/image/upload/v1692346427/megamall/example-qr_fypasd.png"
                        src={qrSource}
                        alt="QR Code"
                        className="ion-w-1-3 ion-h-full"
                        onIonImgDidLoad={(e: any) => e.target.classList.add('show')}
                      />
                    ) : (
                      <QrSkeleton />
                    )}
                  </IonRow>
                  <IonRow className="ion-justify-content-center">
                    <IonText
                      className="ion-text-uppercase ion-text-lg ion-text-gray"
                      style={{ letterSpacing: "1px" }}
                    >
                      tunjukkan qr ini di konter
                    </IonText>
                  </IonRow>
                  <IonRow className="ion-justify-content-center ion-margin-top">
                    <IonButton
                      className="ion-refresh-qr ion-h-12 ion-p-none"
                      size="small"
                      onClick={handleQrRefresh}
                    >
                      <IonIcon
                        icon={refreshOutline}
                        className="ion-icon ion-font-bold"
                        style={{ fontSize: "24px" }}
                        color="light"
                      />
                    </IonButton>
                  </IonRow>
                  <IonRow className="ion-justify-content-center">
                    <IonText className="ion-text-sm ion-text-uppercase">
                      refresh qr
                    </IonText>
                  </IonRow>
                </IonContent>
              </IonModal>
            </>

          ) : (
            <IonSkeletonText animated={true} className="ion-h-10 ion-w-1-3 ion-rounded-2xl"></IonSkeletonText>
          )}
        </IonRow>
      </IonRow>
    </IonCard>
  );
};

export default ProfileCard;
