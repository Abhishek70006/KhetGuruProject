import PageBreadcrumb from "../../components/common/PageBreadCrumb.js";
import MessageForm from "../../components/form/form-elements/MessageForm.js";

import PageMeta from "../../components/common/PageMeta.js";

export default function MessageElements() {
  return (
    <div>
      <PageMeta
        title="GeeCom India | Empowering Farmers and Rural India"
        description="This is React.js Form Elements  Dashboard page for TailAdmin - React.js Tailwind CSS Admin Dashboard Template"
      />
      <PageBreadcrumb pageTitle="Create" />
      <div>
        <div className="space-y-6">
          <MessageForm />
        </div>
      </div>
    </div>
  );
}
