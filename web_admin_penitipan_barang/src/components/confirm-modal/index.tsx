import { createContext, useCallback, useContext, useState, type PropsWithChildren } from "react";
import { Modal, Typography } from "antd";
import {
  ExclamationCircleFilled,
  CheckCircleFilled,
  CloseCircleFilled,
  InfoCircleFilled,
} from "@ant-design/icons";

type ModalType = "confirm" | "warning" | "success" | "error" | "info";

interface ConfirmModalOptions {
  title: string;
  description?: string;
  type?: ModalType;
  okText?: string;
  cancelText?: string;
  onOk?: () => void | Promise<void>;
  onCancel?: () => void;
}

interface ConfirmModalContextValue {
  showModal: (options: ConfirmModalOptions) => void;
}

const ConfirmModalContext = createContext<ConfirmModalContextValue>({
  showModal: () => {},
});

const iconMap: Record<ModalType, React.ReactNode> = {
  confirm: <ExclamationCircleFilled style={{ color: "#2563eb", fontSize: 22 }} />,
  warning: <ExclamationCircleFilled style={{ color: "#f59e0b", fontSize: 22 }} />,
  success: <CheckCircleFilled style={{ color: "#10b981", fontSize: 22 }} />,
  error: <CloseCircleFilled style={{ color: "#ef4444", fontSize: 22 }} />,
  info: <InfoCircleFilled style={{ color: "#2563eb", fontSize: 22 }} />,
};

const okBtnStyle: Record<ModalType, React.CSSProperties> = {
  confirm: { background: "#2563eb", borderColor: "#2563eb" },
  warning: { background: "#f59e0b", borderColor: "#f59e0b" },
  success: { background: "#10b981", borderColor: "#10b981" },
  error: { background: "#ef4444", borderColor: "#ef4444" },
  info: { background: "#2563eb", borderColor: "#2563eb" },
};

export const ConfirmModalProvider: React.FC<PropsWithChildren> = ({ children }) => {
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [options, setOptions] = useState<ConfirmModalOptions>({
    title: "",
    type: "confirm",
  });

  const showModal = useCallback((opts: ConfirmModalOptions) => {
    setOptions(opts);
    setVisible(true);
  }, []);

  const handleOk = async () => {
    if (options.onOk) {
      setLoading(true);
      try {
        await options.onOk();
      } finally {
        setLoading(false);
      }
    }
    setVisible(false);
  };

  const handleCancel = () => {
    options.onCancel?.();
    setVisible(false);
  };

  const type = options.type ?? "confirm";
  const isConfirm = type === "confirm" || type === "warning" || type === "error";

  return (
    <ConfirmModalContext.Provider value={{ showModal }}>
      {children}
      <Modal
        open={visible}
        onOk={handleOk}
        onCancel={handleCancel}
        confirmLoading={loading}
        okText={options.okText ?? (isConfirm ? "Ya" : "OK")}
        cancelText={options.cancelText ?? "Batal"}
        cancelButtonProps={isConfirm ? undefined : { style: { display: "none" } }}
        centered
        width={400}
        styles={{
          header: { borderBottom: "none", paddingBottom: 0 },
          footer: { borderTop: "none", paddingTop: 0 },
          body: { padding: "8px 0 16px" },
        }}
        okButtonProps={{ style: okBtnStyle[type] }}
        title={
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {iconMap[type]}
            <Typography.Text strong style={{ fontSize: 15 }}>
              {options.title}
            </Typography.Text>
          </div>
        }
      >
        {options.description && (
          <Typography.Text type="secondary" style={{ paddingLeft: 32, display: "block" }}>
            {options.description}
          </Typography.Text>
        )}
      </Modal>
    </ConfirmModalContext.Provider>
  );
};

/** Hook untuk memanggil modal dari komponen manapun */
export const useConfirmModal = () => useContext(ConfirmModalContext);
