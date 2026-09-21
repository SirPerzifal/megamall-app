import {
  IonBackButton,
  IonButton,
  IonCol,
  IonContent,
  IonHeader,
  IonIcon,
  IonImg,
  IonItem,
  IonList,
  IonLoading,
  IonPage,
  IonRouterLink,
  IonRow,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonSkeletonText,
  IonText,
  SearchbarCustomEvent,
  useIonRouter,
  useIonViewWillEnter,
} from "@ionic/react";
import React, { SyntheticEvent, useState } from "react";
import useHideIonTabBar from "../../hooks/UserHideIonTabBar";
import { accessibilityOutline, chevronBackOutline, chevronDownOutline, fastFoodOutline, optionsOutline, rose, roseOutline, shirt, shirtOutline, sparklesOutline, storefrontOutline } from "ionicons/icons";
import useStorage from "../../hooks/useStorage";
import { postRequest } from "../../service/axios-api";
import { useParams } from "react-router";
import { Keyboard } from '@capacitor/keyboard';

const DirectoriesDetailPage: React.FC = () => {
  useHideIonTabBar();
  const { id } = useParams<{ id: string }>();
  const { StorageAccessToken, setStorageTenants, StorageTenants, setStorageCategories, StorageCategories } = useStorage
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [categories, setCategories] = useState<Array<object>>([])
  const [tenants, setTenants] = useState<Array<object>>([])
  const [childCategories, setChildCategories] = useState<Array<object>>([])
  const [selectedMainCategory, setSelectedMainCategory] = useState<string | null>(null)
  const [isSearching, setIsSearching] = useState<boolean>(false)
  const [userInput, setUserInput] = useState<string>('')
  const [selectedChildCategory, setSelectedChildCategory] = useState<string | undefined>("")
  const location = useIonRouter()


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
  }

  const getDirectoriesCategories = async (token: string, categId?: string) => {
    if (token != '') {
      try {
        const data = {
          access_token: token,
        }
        let selectedCategory
        if (categId) {
          selectedCategory = categId
        } else {
          selectedCategory = id
        }
        const res = await postRequest(`/ecommerce-categories?parent=shop&type=child&id=${selectedCategory}`, data)
        if (res) {
          setChildCategories(res?.data?.result?.data)
        }
      } catch (err: any) {
        console.log(err, 'check error')
      }
    }
  }

  const getTenants = async (token: string, categoryId: string) => {
    if (token != '') {
      try {
        const data = {
          access_token: token,
        }
        const res = await postRequest(`/shops?category_id=${categoryId}`, data)
        if (res) {
          setTenants(res?.data?.result?.data)
          setStorageTenants(res?.data?.result?.data)
        }
      } catch (err: any) {
        console.log(err, 'check error')
      }
    }
    setIsLoading(false)
  }

  useIonViewWillEnter(async () => {
    // const user = await StorageUserData()
    const storageCategories = await StorageCategories()
    const storageTenants = await StorageTenants()
    // const promotions = await StorageHomePromotions()

    const token = await StorageAccessToken()

    getDirectoriesCategories(token)

    if (storageCategories === null) {
      await getDirectories(token)
    } else {
      setCategories(storageCategories)
    }

    if (storageTenants === null) {
      setIsLoading(true)
      await getTenants(token, id)
    } else {
      setTenants(storageTenants)
    }

    if (selectedMainCategory === null) {
      setIsLoading(true)
      setSelectedMainCategory(id)
      await getTenants(token, id)
    }
  });

  const handleMainCategory = async (ev: any, id: string) => {
    const token = await StorageAccessToken()

    setIsLoading(true)
    setSelectedMainCategory(id)
    getDirectoriesCategories(token, id)
    await getTenants(token, id)
  }

  const handleSearching = async () => {
    if (userInput != '') {
      const storageTenants = await StorageTenants()
      const filteredTenants = storageTenants.filter(
        (priv: any) =>
          priv?.name.toLowerCase().includes(userInput.toLowerCase()) ||
          priv?.direction?.toLowerCase().includes(userInput.toLowerCase())
      );
      setTenants(filteredTenants)
    }
    setIsSearching(false)
  }

  const handleInputChange = (e: SearchbarCustomEvent) => {
    const { value } = e.detail;
    setIsSearching(true)
    setUserInput(value || '')
  }

  const handleFloorChange = async (e: any) => {
    const { value } = e.detail;
    if (value !== 'semua lantai') {
      const storageTenants = await StorageTenants()
      // TODO check category filtered tenants not appearing
      const categoryFilteredTenants = storageTenants.filter(
        (priv: any) => {
          priv?.category_ids.includes(selectedChildCategory?.toLowerCase())
        })

      const filteredTenants = categoryFilteredTenants.filter(
        (priv: any) =>
          priv?.floor === false ||
          priv?.floor.toLowerCase().includes(value.toLowerCase())
      );
      setTenants(filteredTenants)
    } else {
      const storageTenants = await StorageTenants()
      setTenants(storageTenants)
    }
  }

  const handleCategoryChange = async (e: any) => {
    const { value } = e.detail;
    setSelectedChildCategory(value)
    if (value !== '') {
      const storageTenants = await StorageTenants()
      const filteredTenants = storageTenants.filter(
        (priv: any) =>
          priv?.category_ids.includes(value.toLowerCase())
      );
      setTenants(filteredTenants)
    }
  }

  Keyboard.addListener('keyboardWillShow', info => {
    if (location?.routeInfo?.pathname?.split("/")[1] === 'directories') {
      const fabElements = document.getElementsByTagName(
        "ion-fab-button",
      ) as HTMLCollectionOf<HTMLElement>
      for (let i = 0; i < fabElements.length; i++) {
        fabElements[i].style.display = "none";
      }
    }
  });

  Keyboard.addListener('keyboardWillHide', () => {
    if (location?.routeInfo?.pathname?.split("/")[1] === 'directories') {
      const fabElements = document.getElementsByTagName(
        "ion-fab-button",
      ) as HTMLCollectionOf<HTMLElement>
      for (let i = 0; i < fabElements.length; i++) {
        fabElements[i].style.display = "none";
      }
    }
  });

  return (
    <IonPage>
      <IonHeader className="ion-header ion-bg-light">
        <IonRow class="ion-page-header-xs clear-background ion-align-items-center ion-padding-horizontal">
          <IonCol size="12">
            <IonRouterLink
              color="dark"
              routerLink="/directories"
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
          </IonCol>
        </IonRow>
        <IonRow style={{ overflowX: "scroll" }} className="ion-bg-light ion-ms-6 ion-ps-none">
          <div style={{ width: "auto", display: "flex" }} className="">
            {categories && categories.map((value: any, index) => {
              let icon = value?.icon ? value?.icon.split("-") : storefrontOutline
              if (icon[0] === 'shirt') {
                icon = shirtOutline
              } else if (icon[0] === 'accessibility') {
                icon = accessibilityOutline
              } else if (icon[0] === 'sparkles') {
                icon = sparklesOutline
              } else if (icon[0] === 'rose') {
                icon = roseOutline
              } else if (icon[0] === 'fast') {
                icon = fastFoodOutline
              } else {
                icon = storefrontOutline
              }
              return (
                <IonItem lines="none" detail={false} className="ion-m-2 ion-rounded-xl ion-border ion-w-auto" button key={index} onClick={(e) => handleMainCategory(e, value.id)} color={value.id == selectedMainCategory ? "primary" : ""}>
                  <div className="ion-flex ion-flex-column ion-p-2" style={{ alignItems: "center" }}>
                    <IonIcon
                      aria-hidden="true"
                      icon={icon}
                      size="large"
                    />
                    {/* <ionIcon name="airplane-outline"></ionIcon> */}
                    <IonText>{value.name}</IonText>
                  </div>
                </IonItem>
              )
            })}
          </div>
        </IonRow>
        <IonRow className="ion-w-full ion-align-items-center ion-bg-light ion-px-2">
          <IonSearchbar
            placeholder="Cari..."
            showCancelButton="never"
            showClearButton="never"
            className="ion-rounded-xl"
            onIonChange={(e) => handleInputChange(e)}
          ></IonSearchbar>
        </IonRow>
        <IonRow className="ion-w-full ion-bg-light ion-padding-horizontal">
          <IonSelect aria-label="floor" placeholder="pilih lantai" className="ion-w-full ion-rounded-xl ion-custom-input" label="LANTAI" labelPlacement="floating" toggleIcon={chevronDownOutline} onIonChange={handleFloorChange}>
            <IonSelectOption value="semua lantai">ALL</IonSelectOption>
            <IonSelectOption value="lower ground floor">Lower Ground Floor</IonSelectOption>
            <IonSelectOption value="ground floor">Ground Floor</IonSelectOption>
            <IonSelectOption value="upper ground floor">Upper Ground Floor</IonSelectOption>
            <IonSelectOption value="first floor">First Floor</IonSelectOption>
            <IonSelectOption value="second floor">Second Floor</IonSelectOption>
            <IonSelectOption value="island upper ground floor">Island Upper Ground Floor</IonSelectOption>
            <IonSelectOption value="island first floor">Island First Floor</IonSelectOption>
          </IonSelect>
        </IonRow>
        <IonRow className="ion-w-full ion-bg-light ion-padding-horizontal">
          <IonSelect aria-label="subcategory" placeholder="pilih kategori" className="ion-w-full ion-rounded-xl ion-custom-input" label="KATEGORI" labelPlacement="floating" toggleIcon={chevronDownOutline} onIonChange={handleCategoryChange}>
            {childCategories && childCategories.map((value: any, index) => {
              return (
                <IonSelectOption key={index} value={(value?.name).toLowerCase()}>{value?.name}</IonSelectOption>
              )
            })}
          </IonSelect>
        </IonRow>
      </IonHeader>
      <IonContent fullscreen className="ion-apps-bg">
        <IonList>
          {!isLoading ? (
            tenants && tenants.map((value: any, index) => {
              return (
                <IonRouterLink
                  key={index}
                  routerLink={`/tenants/${value?.id}`}
                  routerDirection="forward"
                >
                  <IonItem button>
                    <IonCol size="3">
                      {value?.image && (
                        <IonImg
                          src={`data:/image/jpeg;base64,${value?.image}`}
                          alt={`${value?.name} Image`}
                          className="ion-w-1-3 ion-h-full"
                          onIonImgDidLoad={(e: any) => e.target.classList.add('show')}
                        />
                      )}
                    </IonCol>
                    <IonCol className="ion-my-3">
                      <IonList lines="none" className="ion-bg-transparent">
                        <h1 className="ion-m-none ion-p-none">
                          <IonText className="ion-font-bold ion-text-lg">{value?.name}</IonText>
                        </h1>
                        <IonRow className="ion-align-items-center ion-gap-2 ion-h-6">
                          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 15 15" fill="none">
                            <path d="M7.50006 0.937134C4.91227 0.937134 2.81256 2.82708 2.81256 5.15588C2.81256 8.90588 7.50006 14.0621 7.50006 14.0621C7.50006 14.0621 12.1876 8.90588 12.1876 5.15588C12.1876 2.82708 10.0879 0.937134 7.50006 0.937134ZM7.50006 7.49963C7.12922 7.49963 6.76671 7.38967 6.45837 7.18364C6.15002 6.97761 5.9097 6.68478 5.76779 6.34216C5.62587 5.99955 5.58874 5.62255 5.66109 5.25884C5.73344 4.89512 5.91201 4.56103 6.17424 4.29881C6.43646 4.03658 6.77055 3.85801 7.13427 3.78566C7.49798 3.71331 7.87498 3.75044 8.21759 3.89236C8.5602 4.03427 8.85304 4.2746 9.05907 4.58294C9.26509 4.89128 9.37506 5.25379 9.37506 5.62463C9.37452 6.12175 9.1768 6.59835 8.82529 6.94986C8.47377 7.30137 7.99718 7.49909 7.50006 7.49963Z" fill="#358246" />
                          </svg>
                          <IonItem className="ion-m-none ion-p-none ion-item-detail ion-text-xs">{value?.direction}</IonItem>
                        </IonRow>
                        <IonRow className="ion-align-items-center ion-gap-2">
                          <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M10.6 8.32483C9.70294 8.32483 8.97504 8.98001 8.97504 9.78733C8.97504 11.0873 10.6 12.8748 10.6 12.8748C10.6 12.8748 12.225 11.0873 12.225 9.78733C12.225 8.98001 11.4971 8.32483 10.6 8.32483ZM10.6 10.5998C10.4715 10.5998 10.3458 10.5617 10.2389 10.4903C10.132 10.4189 10.0487 10.3174 9.99952 10.1986C9.95032 10.0798 9.93745 9.94911 9.96253 9.82302C9.98761 9.69694 10.0495 9.58112 10.1404 9.49021C10.2313 9.39931 10.3471 9.3374 10.4732 9.31232C10.5993 9.28724 10.73 9.30011 10.8488 9.34931C10.9676 9.39851 11.0691 9.48182 11.1405 9.58871C11.2119 9.6956 11.25 9.82128 11.25 9.94983C11.2499 10.1222 11.1813 10.2874 11.0595 10.4092C10.9376 10.5311 10.7724 10.5996 10.6 10.5998Z" fill="#358246" />
                            <path d="M7.52502 11.45C7.52502 11.45 6.79524 11.45 4.0551 11.45C1.31497 11.45 1.31497 7.1043 4.0551 7.1043C6.79523 7.1043 7.90941 7.1043 10.2 7.1043C12.4906 7.1043 12.4906 3 10.2 3C7.90941 3 5.90001 3 5.90001 3" stroke="#358246" strokeLinecap="round" />
                            <g clipPath="url(#clip0_518_648)">
                              <path d="M2.60002 0.486938C1.79259 0.486938 1.13751 1.11043 1.13751 1.87835C1.13751 2.76195 2.11251 4.16219 2.47052 4.64583C2.48538 4.66625 2.50486 4.68286 2.52737 4.69432C2.54987 4.70577 2.57476 4.71174 2.60002 4.71174C2.62527 4.71174 2.65016 4.70577 2.67267 4.69432C2.69517 4.68286 2.71465 4.66625 2.72951 4.64583C3.08752 4.16239 4.06252 2.76266 4.06252 1.87835C4.06252 1.11043 3.40744 0.486938 2.60002 0.486938Z" stroke="#358246" strokeLinecap="round" strokeLinejoin="round" />
                            </g>
                            <defs>
                              <clipPath id="clip0_518_648">
                                <rect width="5.20001" height="5.20001" fill="white" />
                              </clipPath>
                            </defs>
                          </svg>
                          <IonItem className="ion-m-none ion-p-none ion-item-detail ion-text-xs">{value?.location}</IonItem>
                        </IonRow>
                      </IonList>
                    </IonCol>
                  </IonItem>
                </IonRouterLink>
              )
            })
          ) : (
            <React.Fragment>
              <IonRow>
                <IonCol size="4">
                  <IonSkeletonText animated={true} className="ion-h-28 ion-w-full ion-rounded-md ion-my-2"></IonSkeletonText>
                </IonCol>
                <IonCol>
                  <IonSkeletonText animated={true} className="ion-h-4 ion-w-36 ion-rounded-md ion-my-3"></IonSkeletonText>
                  <IonSkeletonText animated={true} className="ion-h-3 ion-w-20 ion-rounded-md ion-my-2"></IonSkeletonText>
                  <IonSkeletonText animated={true} className="ion-h-3 ion-w-14 ion-rounded-md ion-my-2"></IonSkeletonText>
                  <IonSkeletonText animated={true} className="ion-h-3 ion-w-10 ion-rounded-md ion-my-2"></IonSkeletonText>
                </IonCol>
              </IonRow>
              <IonRow>
                <IonCol size="4">
                  <IonSkeletonText animated={true} className="ion-h-28 ion-w-full ion-rounded-md ion-my-2"></IonSkeletonText>
                </IonCol>
                <IonCol>
                  <IonSkeletonText animated={true} className="ion-h-4 ion-w-36 ion-rounded-md ion-my-3"></IonSkeletonText>
                  <IonSkeletonText animated={true} className="ion-h-3 ion-w-20 ion-rounded-md ion-my-2"></IonSkeletonText>
                  <IonSkeletonText animated={true} className="ion-h-3 ion-w-14 ion-rounded-md ion-my-2"></IonSkeletonText>
                  <IonSkeletonText animated={true} className="ion-h-3 ion-w-10 ion-rounded-md ion-my-2"></IonSkeletonText>
                </IonCol>
              </IonRow>
              <IonRow>
                <IonCol size="4">
                  <IonSkeletonText animated={true} className="ion-h-28 ion-w-full ion-rounded-md ion-my-2"></IonSkeletonText>
                </IonCol>
                <IonCol>
                  <IonSkeletonText animated={true} className="ion-h-4 ion-w-36 ion-rounded-md ion-my-3"></IonSkeletonText>
                  <IonSkeletonText animated={true} className="ion-h-3 ion-w-20 ion-rounded-md ion-my-2"></IonSkeletonText>
                  <IonSkeletonText animated={true} className="ion-h-3 ion-w-14 ion-rounded-md ion-my-2"></IonSkeletonText>
                  <IonSkeletonText animated={true} className="ion-h-3 ion-w-10 ion-rounded-md ion-my-2"></IonSkeletonText>
                </IonCol>
              </IonRow>
              <IonRow>
                <IonCol size="4">
                  <IonSkeletonText animated={true} className="ion-h-28 ion-w-full ion-rounded-md ion-my-2"></IonSkeletonText>
                </IonCol>
                <IonCol>
                  <IonSkeletonText animated={true} className="ion-h-4 ion-w-36 ion-rounded-md ion-my-3"></IonSkeletonText>
                  <IonSkeletonText animated={true} className="ion-h-3 ion-w-20 ion-rounded-md ion-my-2"></IonSkeletonText>
                  <IonSkeletonText animated={true} className="ion-h-3 ion-w-14 ion-rounded-md ion-my-2"></IonSkeletonText>
                  <IonSkeletonText animated={true} className="ion-h-3 ion-w-10 ion-rounded-md ion-my-2"></IonSkeletonText>
                </IonCol>
              </IonRow>
              <IonRow>
                <IonCol size="4">
                  <IonSkeletonText animated={true} className="ion-h-28 ion-w-full ion-rounded-md ion-my-2"></IonSkeletonText>
                </IonCol>
                <IonCol>
                  <IonSkeletonText animated={true} className="ion-h-4 ion-w-36 ion-rounded-md ion-my-3"></IonSkeletonText>
                  <IonSkeletonText animated={true} className="ion-h-3 ion-w-20 ion-rounded-md ion-my-2"></IonSkeletonText>
                  <IonSkeletonText animated={true} className="ion-h-3 ion-w-14 ion-rounded-md ion-my-2"></IonSkeletonText>
                  <IonSkeletonText animated={true} className="ion-h-3 ion-w-10 ion-rounded-md ion-my-2"></IonSkeletonText>
                </IonCol>
              </IonRow>
            </React.Fragment>
          )}
        </IonList>
      </IonContent>
      <IonLoading isOpen={isSearching} duration={3000} spinner="circles" onIonLoadingWillPresent={handleSearching} />
    </IonPage>
  );
};

export default DirectoriesDetailPage;
