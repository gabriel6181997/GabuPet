import { createContext, type PropsWithChildren, use, useRef, useState } from "react";
import { type ImageSourcePropType } from "react-native";

import { type Species } from "@/pets/pet";

import { type CertificateReading, getScanErrorKey, readCertificate, type ScanErrorKey } from "./read-certificate";

type CertificateScan = {
  id: number;
  photo: ImageSourcePropType;
  status: "reading" | "done" | "failed";
  /** 読み取り中と、失敗したときは null */
  reading: CertificateReading | null;
  /** 失敗したときだけ入る */
  errorKey: ScanErrorKey | null;
};

type CertificateScanContextValue = {
  /** URL から直接開いたときは null */
  scan: CertificateScan | null;
  startScan: (photo: ImageSourcePropType, species: Species) => void;
};

const CertificateScanContext = createContext<CertificateScanContextValue | null>(null);

/** 撮った証明書と読み取り結果を、記録の画面から読み取り結果の画面へ渡す。写真の場所は URL に入れない */
export const CertificateScanProvider = (props: PropsWithChildren) => {
  const [scan, setScan] = useState<CertificateScan | null>(null);
  const lastIdRef = useRef(0);

  const readPhoto = async (id: number, photo: ImageSourcePropType, species: Species) => {
    let nextScan: CertificateScan;

    try {
      nextScan = { id, photo, status: "done", reading: await readCertificate(photo, species), errorKey: null };
    } catch (error) {
      console.warn("証明書を読み取れませんでした", error);
      nextScan = { id, photo, status: "failed", reading: null, errorKey: getScanErrorKey(error) };
    }

    // 待っている間に撮り直したときは、古い写真の結果を使わない
    if (id === lastIdRef.current) {
      setScan(nextScan);
    }
  };

  const startScan = (photo: ImageSourcePropType, species: Species) => {
    lastIdRef.current += 1;
    setScan({ id: lastIdRef.current, photo, status: "reading", reading: null, errorKey: null });
    void readPhoto(lastIdRef.current, photo, species);
  };

  return <CertificateScanContext value={{ scan, startScan }}>{props.children}</CertificateScanContext>;
};

export const useCertificateScan = () => {
  const context = use(CertificateScanContext);

  if (!context) {
    throw new Error("useCertificateScan は CertificateScanProvider の中で使ってください");
  }

  return context;
};
