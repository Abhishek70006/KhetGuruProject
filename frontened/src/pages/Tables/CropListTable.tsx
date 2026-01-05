import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import PageMeta from "../../components/common/PageMeta";
import CropListTableOne from "../../components/tables/BasicTables/CropListTableOne";

export default function CropLisTable() {
  return (
    <>
      <PageMeta
        title="GeeCom India | Empowering Farmers and Rural India"
        description="This is React.js Basic Tables Dashboard page for TailAdmin - React.js Tailwind CSS Admin Dashboard Template"
      />
      <PageBreadcrumb pageTitle="List" />
      <div className="space-y-6">
        <ComponentCard title="crop List">
          <CropListTableOne />
        </ComponentCard>
      </div>
    </>
  );
}
