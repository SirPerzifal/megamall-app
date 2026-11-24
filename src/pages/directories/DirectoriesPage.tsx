import {
  IonButton,
  IonCol,
  IonContent,
  IonHeader,
  IonIcon,
  IonImg,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonPage,
  IonRow,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonSkeletonText,
  IonText,
  IonThumbnail,
  IonTitle,
  IonToolbar,
  SelectChangeEventDetail,
  useIonViewWillEnter,
} from "@ionic/react";
import ExploreContainer from "../../components/ExploreContainer";
import {
  accessibilityOutline,
  chevronDownOutline,
  chevronForwardOutline,
  fastFoodOutline,
  gridOutline,
  layersOutline,
  locationSharp,
  mapOutline,
  optionsOutline,
  pinOutline,
  roseOutline,
  shirtOutline,
  sparklesOutline,
  storefrontOutline,
} from "ionicons/icons";
import React, { SyntheticEvent, useEffect, useState } from "react";
import "./DirectoriesPage.css";
import DirectorySkeleton from "../../components/SkeletonLoad/DirectorySkeleton";
import useStorage from "../../hooks/useStorage";
import { postRequest } from "../../service/axios-api";
import { setBottomNavigationVisible } from "../../components/KeyboardFabController";

const hasValidImage = (image: any): boolean => {
  if (!image) return false;
  if (typeof image !== "string") return false;
  const trimmed = image.trim();
  if (trimmed === "" || trimmed === "false" || trimmed === "null" || trimmed === "undefined") {
    return false;
  }
  return trimmed.length > 20;
};

const getCategoryIcon = (category: any) => {
  const name = String(category?.name || "").toLowerCase();
  const iconStr = String(category?.icon || "").toLowerCase();

  if (iconStr.includes("shirt") || name.includes("fashion") || name.includes("pakaian") || name.includes("baju")) {
    return shirtOutline;
  }
  if (iconStr.includes("fast") || name.includes("food") || name.includes("f&b") || name.includes("kuliner") || name.includes("restaurant") || name.includes("cafe")) {
    return fastFoodOutline;
  }
  if (iconStr.includes("sparkles") || name.includes("beauty") || name.includes("kecantikan") || name.includes("salon")) {
    return sparklesOutline;
  }
  if (iconStr.includes("rose") || name.includes("lifestyle") || name.includes("flower")) {
    return roseOutline;
  }
  if (iconStr.includes("accessibility") || name.includes("kids") || name.includes("anak")) {
    return accessibilityOutline;
  }
  if (iconStr.includes("grid") || name.includes("all") || name.includes("semua")) {
    return gridOutline;
  }
  return storefrontOutline;
};

const DirectoriesPage: React.FC = () => {
  const { StorageAccessToken, StorageUser, setStorageFacilities, setStorageHeader, StorageHeader, StorageFacilities, setStorageCategories, StorageCategories, setStorageFacilitiesCategories, StorageFacilitiesCategories } = useStorage

  const [isStore, setIsStore] = React.useState<boolean>(true);
  const [isFacilities, setIsFacilities] = React.useState<boolean>(false);
  const [isLoaded, setIsLoaded] = useState<boolean>(false)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [filter, setFilter] = useState<string>('bank')
  const [facilities, setFacilities] = useState<Array<object>>([])
  const [categories, setCategories] = useState<Array<object>>([])
  const [facilitiesCategories, setFacilitiesCategories] = useState<Array<object>>([])
  const [headerSrc, setHeaderSrc] = useState<string | undefined>('')
  const [imgErrors, setImgErrors] = useState<Record<string | number, boolean>>({})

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
  const handleClick = (e: SyntheticEvent, tabs: string) => {
    e.preventDefault();
    if (tabs && tabs === "store") {
      setIsStore(true);
      setIsFacilities(false);
    } else {
      setIsFacilities(true);
      setIsStore(false);
    }
  };

  const handleFacilitiesChange = async (e: any) => {
    const { value } = e.detail;
    const storageFacilities = (await StorageFacilities()) ?? []
    if (value !== '') {
      const filteredFacilities = storageFacilities.filter(
        (priv: any) =>
          Array.isArray(priv?.category_ids) &&
          priv.category_ids.map((c: string) => String(c).toLowerCase()).includes(value.toLowerCase())
      );
      setFacilities(filteredFacilities)
    } else {
      setFacilities(storageFacilities)
    }
  }

  const getFacilities = async (token: string) => {
    if (token != '') {
      try {
        const data = {
          access_token: token,
        }
        const res = await postRequest('/facilities', data)
        if (res) {
          setFacilities(res?.data?.result?.data)
          setStorageFacilities(res?.data?.result?.data)
        }
      } catch (err: any) {
        console.log(err, 'check error')
      }
    }
    // setIsFacilitesLoading(false)
  }

  const getFacilitiesCategories = async (token: string) => {
    if (token != '') {
      try {
        const data = {
          access_token: token
        }
        const res = await postRequest('/ecommerce-categories?parent=facility', data)
        if (res) {
          setFacilitiesCategories(res?.data?.result?.data)
          setStorageFacilitiesCategories(res?.data?.result?.data)
          // setStorageCategories(res?.data?.result?.data)
        }
      } catch (err: any) {

      }
    }
  }

  const getDirectories = async (token: string) => {
    if (token != '') {
      try {
        const data = {
          access_token: token,
        }
        const res = await postRequest('/ecommerce-categories?parent=shop&type=main', data)
        if (res) {
          setCategories(res?.data?.result?.data)
          setStorageCategories(res?.data?.result?.data)
          // setFacilities(res?.data?.result?.data)
        }
      } catch (err: any) {
        console.log(err, 'check error')
      }
    }
    setIsLoading(false)
  }

  useIonViewWillEnter(async () => {
    setBottomNavigationVisible(true);
    const token = await StorageAccessToken()
    const storageFacilities = await StorageFacilities()
    const storageCategories = await StorageCategories()
    const storageFacilitiesCategories = await StorageFacilitiesCategories()
    const storageHeader = await StorageHeader()

    if (storageHeader) {
      setHeaderSrc(storageHeader)
    }
    getHeaderSrc(token)

    if (storageCategories) {
      setCategories(storageCategories)
    } else {
      setIsLoading(true)
    }
    getDirectories(token)

    if (storageFacilities) {
      setFacilities(storageFacilities)
    }
    getFacilities(token)

    if (storageFacilitiesCategories) {
      setFacilitiesCategories(storageFacilitiesCategories)
    }
    getFacilitiesCategories(token)
  });

  return (
    <IonPage>
      <IonHeader className="ion-header">
        <IonRow class="ion-page-header-sm ion-justify-content-center ion-align-items-center" style={headerSrc ? { backgroundImage: `url(data:image/jpeg;base64,${headerSrc})` } : undefined}>
          <h1
            className="ion-text-3xl ion-text-uppercase ion-font-semibold ion-text-light"
            style={{ wordSpacing: "30px" }}
          >
            <IonText style={{ wordSpacing: "30px" }}>Directory</IonText>
          </h1>
        </IonRow>
        {/* <IonRow className="ion-padding-top ion-mx-16 ion-bg-light ion-w-full"> */}
        <IonRow className="ion-padding-top ion-padding-bottom ion-bg-light ion-px-16">
          <IonSegment
            value={isStore ? "store" : "facilities"}
            style={{ height: "40px" }}
          >
            <IonSegmentButton
              value="store"
              onClick={(e) => {
                handleClick(e, "store");
              }}
            >
              <IonLabel
                className="ion-text-uppercase ion-font-bold"
                style={{ color: "#358246" }}
              >
                toko
              </IonLabel>
            </IonSegmentButton>
            <IonSegmentButton
              value="facilities"
              onClick={(e) => {
                handleClick(e, "facilities");
              }}
            >
              <IonLabel
                className="ion-text-uppercase ion-font-bold"
                style={{ color: "#358246" }}
              >
                fasilitas
              </IonLabel>
            </IonSegmentButton>
          </IonSegment>
        </IonRow>
        {isFacilities && (
          <IonRow className="ion-justify-content-center ion-px-8 ion-bg-light ion-mx-auto">
            <IonSelect onIonChange={handleFacilitiesChange} aria-label="kategori" interface="popover" placeholder="Bank" color="danger" className="ion-w-full ion-rounded-xl ion-category-input" label="PILIH KATEGORI" labelPlacement="stacked" toggleIcon={chevronDownOutline}>
              {/* <IonSelectOption color="danger" value="all">Semua</IonSelectOption> */}
              {facilitiesCategories && facilitiesCategories.map((value: any, index) => {
                return (
                  <IonSelectOption key={index} value={(value?.name).toLowerCase()}>{value?.name}</IonSelectOption>
                )
              })}
              {/* <IonSelectOption color="danger" value="bank">Bank</IonSelectOption>
              <IonSelectOption color="danger" value="park">Parkir</IonSelectOption> */}
            </IonSelect>
          </IonRow>
        )}
      </IonHeader>
      <IonContent>
        {isStore && (
          <IonList className="ion-mt-3 ion-margin-horizontal" lines="none">
            {!isLoading ? (
              categories && categories.length > 0 ? (
                categories.map((value: any, index: number) => {
                  const showImage = hasValidImage(value?.image) && !imgErrors[value?.id];
                  return (
                    <IonItem
                      key={value?.id ?? index}
                      className="ion-margin-vertical ion-categories-item"
                      button
                      detail={false}
                      routerLink={`/directories/${value?.id}`}
                      routerDirection="forward"
                    >
                      {showImage ? (
                        <IonImg
                          src={`data:image/jpeg;base64,${value.image}`}
                          alt={value?.name || "Kategori"}
                          className="ion-w-full ion-h-auto ion-rounded-xl"
                          onIonImgDidLoad={(e: any) => e.target.classList.add('show')}
                          onIonError={() => {
                            setImgErrors((prev) => ({ ...prev, [value?.id]: true }));
                          }}
                        />
                      ) : (
                        <div className="category-fallback-card ion-w-full">
                          <div className="category-fallback-content">
                            <div className="category-fallback-icon-wrap">
                              <IonIcon icon={getCategoryIcon(value)} className="category-fallback-icon" />
                            </div>
                            <div className="category-fallback-info">
                              <h3 className="category-fallback-title">{value?.name || "Kategori"}</h3>
                              <span className="category-fallback-subtitle">Lihat Toko & Tenant</span>
                            </div>
                          </div>
                          <div className="category-fallback-action">
                            <IonIcon icon={chevronForwardOutline} className="category-fallback-arrow" />
                          </div>
                        </div>
                      )}
                    </IonItem>
                  );
                })
              ) : (
                <div className="ion-text-center ion-padding ion-mt-5">
                  <IonIcon icon={storefrontOutline} style={{ fontSize: "48px", color: "#358246" }} />
                  <p className="ion-text-gray ion-mt-2">Belum ada kategori toko tersedia</p>
                </div>
              )
            ) : (
              <>
                <DirectorySkeleton />
                <DirectorySkeleton />
                <DirectorySkeleton />
                <DirectorySkeleton />
                <DirectorySkeleton />
              </>
            )}
          </IonList>
        )}
        {isFacilities && (
          <IonList className="ion-mt-3 ion-margin-horizontal">
            {facilities && (
              facilities && facilities.map((value: any, index: number) => {
                return (
                  <IonItem
                    className="ion-margin-vertical ion-my-5 ion-pe-4"
                    detail={false}
                    key={index}
                  >
                    <IonList lines="none" className="ion-padding-bottom">
                      <h1 className="ion-m-none ion-p-none ion-mb-3" style={{ lineHeight: "1px" }}>
                        <IonText className="ion-font-bold ion-text-lg">{value?.name}</IonText>
                      </h1>
                      <IonRow className="ion-align-items-center ion-gap-3">
                        <svg xmlns="http://www.w3.org/2000/svg" width="21" height="21" viewBox="0 0 21 21" fill="none">
                          <path d="M10.5 1.59354C7.04961 1.59354 4.25 4.07771 4.25 7.13875C4.25 12.0678 10.5 18.8453 10.5 18.8453C10.5 18.8453 16.75 12.0678 16.75 7.13875C16.75 4.07771 13.9504 1.59354 10.5 1.59354ZM10.5 10.2194C10.0055 10.2194 9.5222 10.0749 9.11107 9.80407C8.69995 9.53326 8.37952 9.14836 8.1903 8.69802C8.00108 8.24769 7.95157 7.75215 8.04804 7.27408C8.1445 6.796 8.3826 6.35686 8.73223 6.01219C9.08186 5.66752 9.52732 5.43279 10.0123 5.3377C10.4972 5.2426 10.9999 5.29141 11.4567 5.47795C11.9135 5.66448 12.304 5.98037 12.5787 6.38566C12.8534 6.79095 13 7.26744 13 7.75488C12.9993 8.4083 12.7357 9.03475 12.267 9.49679C11.7983 9.95882 11.1628 10.2187 10.5 10.2194Z" fill="#358246" />
                        </svg>
                        <IonItem className="ion-m-none ion-p-none ion-item-detail">{value?.direction}</IonItem>
                      </IonRow>
                      <IonRow className="ion-align-items-center ion-gap-3">
                        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="25" viewBox="0 0 22 25" fill="none">
                          <path d="M6.18748 13.2873L3.71643 14.2214C2.99455 14.5911 2.99455 15.1964 3.71643 15.5661L9.78674 18.6853C10.4795 19.0406 11.6197 19.0406 12.3125 18.6853L18.3828 15.5661C19.1047 15.1964 19.1047 14.5911 18.3828 14.2214L15.8125 13.2873M18.3336 7.3278L12.2075 4.18089C11.5435 3.83893 10.4566 3.83893 9.79255 4.18089L3.67056 7.3278C2.94868 7.69748 2.94868 8.30237 3.67056 8.67205L9.74087 11.7912C10.4336 12.147 11.5739 12.147 12.2666 11.7912L18.3369 8.67205C19.0555 8.30237 19.0555 7.69702 18.3336 7.3278Z" stroke="#358246" strokeLinecap="round" strokeLinejoin="round" />
                          <path d="M5.3125 9.83688L3.66641 10.5682C2.94453 10.9379 2.94453 11.5433 3.66641 11.9129L9.73672 15.0317C10.4295 15.3875 11.5697 15.3875 12.2625 15.0317L18.3328 11.9129C19.0587 11.5433 19.0588 10.9379 18.3369 10.5682L16.6875 9.83688" stroke="#358246" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <IonItem className="ion-m-none ion-p-none ion-item-detail">{value?.floor}</IonItem>
                      </IonRow>
                      <IonRow className="ion-align-items-center ion-gap-3">
                        <svg width="21" height="21" viewBox="0 0 21 21" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <g clipPath="url(#clip0_428_1627)">
                            <path d="M14.5 12.819C13.1198 12.819 12 13.8127 12 15.0371C12 17.0087 14.5 19.7197 14.5 19.7197C14.5 19.7197 17 17.0087 17 15.0371C17 13.8127 15.8802 12.819 14.5 12.819ZM14.5 16.2693C14.3022 16.2693 14.1089 16.2115 13.9444 16.1032C13.78 15.9949 13.6518 15.8409 13.5761 15.6608C13.5004 15.4806 13.4806 15.2824 13.5192 15.0912C13.5578 14.9 13.653 14.7243 13.7929 14.5864C13.9327 14.4486 14.1109 14.3547 14.3049 14.3167C14.4989 14.2786 14.7 14.2981 14.8827 14.3727C15.0654 14.4474 15.2216 14.5737 15.3315 14.7358C15.4414 14.898 15.5 15.0885 15.5 15.2835C15.4997 15.5449 15.3943 15.7955 15.2068 15.9803C15.0193 16.1651 14.7651 16.2691 14.5 16.2693Z" fill="#358246" />
                          </g>
                          <path d="M11 17.2553C11 17.2553 9.87726 17.2553 5.66168 17.2553C1.4461 17.2553 1.44611 10.6644 5.66168 10.6644C9.87726 10.6644 10.9521 10.6644 14.476 10.6644C18 10.6644 18 4.43971 14.476 4.43971C10.9521 4.43971 8.5 4.43971 8.5 4.43971" stroke="#358246" strokeLinecap="round" />
                          <g clipPath="url(#clip1_428_1627)">
                            <path d="M4.5 1.23506C3.25781 1.23506 2.25 2.18067 2.25 3.34532C2.25 4.68542 3.75 6.80908 4.30078 7.54259C4.32364 7.57355 4.35361 7.59875 4.38823 7.61612C4.42285 7.63349 4.46115 7.64254 4.5 7.64254C4.53885 7.64254 4.57715 7.63349 4.61177 7.61612C4.64639 7.59875 4.67636 7.57355 4.69922 7.54259C5.25 6.80939 6.75 4.68649 6.75 3.34532C6.75 2.18067 5.74219 1.23506 4.5 1.23506Z" stroke="#358246" strokeLinecap="round" strokeLinejoin="round" />
                          </g>
                          <defs>
                            <clipPath id="clip0_428_1627">
                              <rect width="8" height="7.88652" fill="white" transform="translate(10.5 12.3262)" />
                            </clipPath>
                            <clipPath id="clip1_428_1627">
                              <rect width="8" height="7.88652" fill="white" transform="translate(0.5 0.49646)" />
                            </clipPath>
                          </defs>
                        </svg>

                        <IonItem className="ion-m-none ion-p-none ion-item-detail">{value?.location}</IonItem>
                      </IonRow>
                    </IonList>

                  </IonItem>
                )
              })
            )}

          </IonList>
        )}
      </IonContent>
    </IonPage >
  );
};

export default DirectoriesPage;
