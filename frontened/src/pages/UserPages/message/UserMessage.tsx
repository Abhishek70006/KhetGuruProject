import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Mail, X, LogOut } from "lucide-react";
import Swal from "sweetalert2";
import logo from "../../../assests/images/khetgurunew.png";
import {
  GetUserMessages,
  UpdateMessageReadStatus,
  fetchUnreadMessagesCount,
} from "../../../services/Common";
import Navbar from "../../../components/common/Navbar";
import Footer from "../../../components/common/Footer";

interface MasterMessage {
  Subject: string;
  Message_Text: string;
}

interface UserMessage {
  User_Message_ID: number;
  Is_Read: number;
  masterMessage: MasterMessage;
}

const UserMessages = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<UserMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMsg, setSelectedMsg] = useState<UserMessage | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  // ✅ Fetch messages
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const res = await GetUserMessages({ User_ID: userId });
        setMessages(res.data.data || []);
      } catch (err) {
        console.error("Failed to fetch messages:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMessages();
  }, [userId]);

  // ✅ Unread count for Navbar
  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const res = await fetchUnreadMessagesCount({ User_ID: userId });
        if (res.data?.status === 200) {
          setUnreadCount(Number(res.data.data) || 0);
        }
      } catch (err) {
        console.error("Unread count error:", err);
      }
    };
    if (userId) fetchUnread();
  }, [userId]);

  // ✅ Logout handler
  const handleLogout = () => {
    Swal.fire({
      title: "क्या आप लॉगआउट करना चाहते हैं?",
      text: "आप लॉगआउट हो जाएंगे।",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "हाँ, लॉगआउट करें",
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.removeItem("user");
        Swal.fire(
          "लॉगआउट!",
          "आप सफलतापूर्वक लॉगआउट हो गए हैं।",
          "success"
        ).then(() => navigate("/"));
      }
    });
  };

  // ✅ Update message status
  const handleMarkAsRead = async (msg: UserMessage) => {
    try {
      if (msg.Is_Read === 0) {
        await UpdateMessageReadStatus({
          User_Message_ID: msg.User_Message_ID,
          Is_Read: 1,
          Add_Update_By_User: userId,
        });

        setMessages((prev) =>
          prev.map((m) =>
            m.User_Message_ID === msg.User_Message_ID ? { ...m, Is_Read: 1 } : m
          )
        );
      }
      setSelectedMsg(msg);
    } catch (err) {
      console.error("Failed to update message status:", err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#E4F5D5]">
        <p className="text-lg text-gray-600">Loading messages...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-cover bg-center relative bg-[#E4F5D5]">
      {/* ✅ Sticky Navbar identical to YearSeasonForm */}
      <div className="sticky top-0 z-50 bg-[#E4F5D5]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 bg-green-200">
          <Navbar userId={userId} unreadCount={unreadCount} />
        </div>
      </div>

      {/* ✅ Main Content */}
      <div className="flex-1 max-w-5xl mx-auto w-full px-6 py-8">
        <button
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-gray-100 rounded-xl transition-colors mb-5 bg-red-100"
        >
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>

        {messages.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
              <Mail className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              आपको अभी तक कोई संदेश प्राप्त नहीं हुआ है।
            </h3>
            <p className="text-gray-600">
              You haven’t received any messages yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {messages.map((msg) => (
              <div
                key={msg.User_Message_ID}
                onClick={() => handleMarkAsRead(msg)}
                className={`bg-white rounded-2xl border shadow-sm p-6 transition-all duration-300 ease-out cursor-pointer overflow-hidden ${
                  msg.Is_Read === 0
                    ? "border-green-400 shadow-lg"
                    : "border-gray-200 hover:shadow-xl hover:-translate-y-1 hover:border-green-300"
                }`}
              >
                <h2 className="font-bold text-gray-800 text-lg mb-2 truncate">
                  {msg.masterMessage?.Subject || "No Subject"}
                </h2>
                <div
                  className="text-gray-600 mb-3 text-sm line-clamp-3"
                  dangerouslySetInnerHTML={{
                    __html: msg.masterMessage?.Message_Text || "No Message",
                  }}
                />
                <div className="flex justify-between items-center">
                  {msg.Is_Read === 0 ? (
                    <span className="px-3 py-1 bg-red-100 text-red-700 text-xs font-medium rounded-lg">
                      Unread
                    </span>
                  ) : (
                    <span className="px-3 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded-lg">
                      Read
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ✅ Modal for message details */}
      {selectedMsg && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 relative">
            <button
              onClick={() => setSelectedMsg(null)}
              className="absolute top-3 right-3 p-1 rounded-full hover:bg-gray-100"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
            <h2 className="text-xl font-bold text-gray-800 mb-3">
              {selectedMsg.masterMessage?.Subject || "No Subject"}
            </h2>
            <div
              className="text-gray-700 mb-4"
              dangerouslySetInnerHTML={{
                __html: selectedMsg.masterMessage?.Message_Text || "No Message",
              }}
            />
            <span
              className={`px-3 py-1 text-xs font-medium rounded-lg ${
                selectedMsg.Is_Read === 0
                  ? "bg-red-100 text-red-700"
                  : "bg-green-100 text-green-700"
              }`}
            >
              {selectedMsg.Is_Read === 0 ? "Unread" : "Read"}
            </span>
          </div>
        </div>
      )}

      {/* ✅ Footer identical to YearSeasonForm */}
      <div className="mt-4">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 bg-[#E9FEEF]">
          <Footer />
        </div>
      </div>
    </div>
  );
};

export default UserMessages;
