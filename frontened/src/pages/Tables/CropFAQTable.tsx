import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import PageMeta from "../../components/common/PageMeta";
import CropFAQMasterTableOne from "../../components/tables/BasicTables/CropFAQMasterTableOne";

export default function BasicTables() {
  return (
    <>
      <PageMeta
        title="GeeCom India | Empowering Farmers and Rural India"
        description="This is React.js Basic Tables Dashboard page for TailAdmin - React.js Tailwind CSS Admin Dashboard Template"
      />
      <PageBreadcrumb pageTitle="List" />
      <div className="space-y-6">
        <ComponentCard title="Crop FAQ Master List">
          <CropFAQMasterTableOne />
        </ComponentCard>
      </div>
    </>
  );
}
