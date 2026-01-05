import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Grid3X3, List, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { GetAllActiveCropMaster } from "../../services/Common";


const CropSelectionPage = () => {
  const [viewMode, setViewMode] = useState("grid");
  const [crops, setCrops] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Fetch crops from API
  useEffect(() => {
    const fetchCrops = async () => {
      try {
        const res = await GetAllActiveCropMaster();  // 👈 service call
        if (res.data.success) {
          setCrops(res.data.data);
        }
      } catch (error) {
        console.error("Error fetching crops:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCrops();
  }, []);

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.05 } },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-green-100 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-gray-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">फसल चुनें</h1>
              <p className="text-gray-600">Select Your Crop</p>
            </div>
          </div>
          <button
            onClick={() => setViewMode(viewMode === "grid" ? "list" : "grid")}
            className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
          >
            {viewMode === "grid" ? (
              <List className="w-5 h-5 text-gray-600" />
            ) : (
              <Grid3X3 className="w-5 h-5 text-gray-600" />
            )}
          </button>
        </div>
      </div>

      {/* Crops List */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {loading ? (
          <p className="text-center text-gray-500">Loading crops...</p>
        ) : crops.length === 0 ? (
          <p className="text-center text-red-500">No crops found.</p>
        ) : (
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className={
              viewMode === "grid"
                ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8"
                : "space-y-4"
            }
          >
            {crops.map((crop) => (
              <motion.div
                key={crop.Crop_list_ID}
                variants={item}
                onClick={() =>
                  navigate(`/crop/crop-category/${crop.Crop_list_ID}`)
                }
                className={`group cursor-pointer ${
                  viewMode === "list" ? "flex items-center" : ""
                }`}
              >
                <div
                  className={`bg-white rounded-2xl border border-gray-200 shadow-sm hover:border-green-400 hover:shadow-md transition-all ${
                    viewMode === "list"
                      ? "p-4 flex-1 flex items-center gap-4"
                      : "p-6 flex flex-col items-center justify-center"
                  }`}
                >
                  {/* Crop Image */}
                  <div
                    className={`
                      flex items-center justify-center overflow-hidden
                      bg-green-100 group-hover:bg-green-200
                      ${
                        viewMode === "list"
                          ? "w-20 h-20 rounded-full"
                          : "w-48 h-48 mb-4 rounded-2xl"
                      }
                    `}
                  >
                    {crop.Crop_Image ? (
                      <img
                        src={crop.Crop_Image}
                        alt={crop.Crop_Name}
                        className="w-40 h-40 object-contain mx-auto"
                      />
                    ) : (
                      <span
                        className={
                          viewMode === "list" ? "text-3xl" : "text-5xl"
                        }
                      >
                        🌱
                      </span>
                    )}
                  </div>
                  {/* Crop Name */}
                  <div
                    className={viewMode === "list" ? "flex-1" : "text-center"}
                  >
                    <h3 className="font-bold text-gray-800 text-lg mb-1 group-hover:text-green-700">
                      {crop.Crop_Name}
                    </h3>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default CropSelectionPage;