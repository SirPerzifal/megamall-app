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
import "./PromotionsPage.css";
import { postRequest } from "../../service/axios-api";
import useStorage from "../../hooks/useStorage";

const PromotionsPage: React.FC = () => {
  const modal = useRef<HTMLIonModalElement>(null);
  const { StorageAccessToken, setStorageHomePromotions, StorageHeader, setStorageHeader, StorageHomePromotions } = useStorage
  const [promotions, setPromotions] = useState<Array<object>>([])
  const [isPromotionsLoading, setIsPromotionsLoading] = useState<boolean>(false)
  const [userInput, setUserInput] = useState<string>('')
  const [isSearching, setIsSearching] = useState<boolean>(false)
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

  const getPromotions = async (token: string) => {
    try {
      const data = {
        access_token: token
      }
      const res = await postRequest('/promotions', data)
      setPromotions(res?.data?.result?.data)
      setStorageHomePromotions(res?.data?.result?.data)
    } catch (err: any) {
      console.log(err)
    }
    setIsPromotionsLoading(false)
  }

  useIonViewWillEnter(async () => {
    const storagePromotions = await StorageHomePromotions(false)
    const storageHeader = await StorageHeader()

    const token = await StorageAccessToken()

    if (storagePromotions === null || storagePromotions.length === 5) {
      setIsPromotionsLoading(true)
      await getPromotions(token)
    } else {
      setPromotions(storagePromotions)
    }

    if (storageHeader === null) {
      getHeaderSrc(token)
    } else {
      setHeaderSrc(storageHeader)
    }
  });

  const handleInputChange = (e: SearchbarCustomEvent) => {
    const { value } = e.detail;
    setIsSearching(true)
    setUserInput(value || '')
  }

  const handleSearching = async () => {
    if (userInput != '') {
      const storagePrivileges = await StorageHomePromotions(false)
      const filteredPrivileges = storagePrivileges.filter(
        (priv: any) =>
          priv?.shop.toLowerCase().includes(userInput.toLowerCase()) ||
          priv?.title.toLowerCase().includes(userInput.toLowerCase())
      );
      setPromotions(filteredPrivileges)
    } else {
      const storagePrivileges = await StorageHomePromotions(false)
      setPromotions(storagePrivileges)
    }
    setIsSearching(false)
  }

  const handleRefresh = async (event: CustomEvent<RefresherEventDetail>) => {
    setIsPromotionsLoading(true)
    // Any calls to load data go here
    // const token = await StorageAccessToken()
    const token = await StorageAccessToken()

    await getPromotions(token)
    event.detail.complete();
    // setTimeout(async () => {
    // }, 2000);
  }

  return (
    <IonPage>
      <IonHeader className="">
        <IonGrid style={{ paddingTop: "40px", backgroundImage: `url(data:/image/jpeg;base64,${headerSrc})` }} className="ion-page-header-xs">
          <IonBackButton
            color="light"
            className="ion-position-absolute ion-mx-3"
            text=""
          />
          <IonRow className="ion-justify-content-center ion-align-items-center">
            <h1 style={{ margin: "0", lineHeight: 1 }} className="ion-text-light">
              <IonText className="ion-text-uppercase ion-text-3xl ion-font-semibold">
                promotions
              </IonText>
            </h1>
          </IonRow>
        </IonGrid>
        <IonRow className="ion-bg-light ion-w-full">
          <IonRow className="ion-bg-searchbar ion-w-full ion-margin ion-rounded-xl ion-align-items-center">
            <IonCol size="9.5">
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
            <IonCol size="2.5">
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
            </IonCol>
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
            {!isPromotionsLoading ? (
              promotions && promotions.map((value: any, index: number) => {
                return (
                  <IonCol size="6" className="ion-p-none ion-p-1 ion-my-2 ion-text-center" key={index}>
                    <IonRouterLink
                      routerLink={`/home/promotions/${value?.id}`}
                      routerDirection="forward"
                      className=""
                    >
                      <IonRow>
                        <IonCol size="12">
                          <IonImg
                            src={`data:/image/jpeg;base64,${value?.main_banner}`}
                            alt={`${value?.shop} Promotions Image`}
                            className="ion-w-full ion-my-2"
                            onIonImgDidLoad={(e: any) => e.target.classList.add('show')}
                          // style={{objectFit: "cover", objectPosition: "center left", height: "200px"}}
                          />
                        </IonCol>
                        <IonText className="ion-text-sm ion-mx-3 ion-text-start">
                          <p className="ion-m-none ion-font-semibold" style={{ color: "#000" }}>{value?.title}</p>
                          <p className="ion-m-none ion-text-xs ion-mt-1" style={{ color: "#A7A7A7" }}>
                            {value.date}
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

export default PromotionsPage;
