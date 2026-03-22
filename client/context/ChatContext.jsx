import { children, createContext, useContext, useState, useEffect } from "react";
import { AuthContext } from "./AuthContext";
import { toast } from "react-hot-toast";

export const ChatContext = createContext();

export const ChatProvider = ({children}) => {

    const [messages, setMessages] = useState([]);
    const [onlineUsers, setOnlineUsers] = useState([]);
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [unseenMessages, setUnseenMessages] = useState({});

    const {socket} = useContext(AuthContext);
    const {axios} = useContext(AuthContext);

    //function to get all users for sidebar
    const getUsers = async () => {
        try {
            const {data} = await axios.get("/api/messages/users");
            if(data.success){
                setUsers(data.filterUsers);
                setUnseenMessages(data.unseenMessages);
            }
        } catch (error) {
            toast.error(error.message);
        }
    }

    //function to get messages for selected user
    const getMessages = async (userId) => {
        try {
            const {data} = await axios.get(`/api/messages/${userId}`);
            if(data.success){
                setMessages(data.messages);
            }
        } catch (error) {
            toast.error(error.message);
        }
    }

    //function to send messages for selected user
    const sendMessages = async (messageData) => {
        try {
            const {data} = await axios.post(`/api/messages/send/${selectedUser._id}`, messageData);
            if(data.success){
                setMessages((prevMessages) => [...prevMessages, data.newMessages]);
            }else{
                toast.error(data.error);
            }
        } catch (error) {
            toast.error(error.message);
        }
    }

    //function to subscribe to messages for selected user
    const subscribeToMessages = () => {
        if(!socket) return;

        socket.on("newMessages", (newMessages) => {
            if(selectedUser && newMessages[0].senderId === selectedUser._id) {
                newMessages[0].seen = true;
                setMessages((prevMessages) => [...prevMessages, ...newMessages]);
                axios.put(`/api/messages/mark/${newMessages[0]._id}`)
            } else {
                setUnseenMessages((prevUnseenMessages) => ({
                    ...prevUnseenMessages, [newMessages[0].senderId]: prevUnseenMessages[newMessages[0].senderId] ? prevUnseenMessages[newMessages[0].senderId] + 1 : 1
                }));
            }
        });
    }

    //function to unsubscribe from messages
    const unsubscribeFromMessages = () => {
        if(socket) socket.off("newMessages");
    }

    useEffect(() => {
        subscribeToMessages();
        return () => {
            unsubscribeFromMessages();
        }
    }, [socket, selectedUser]);

    useEffect(() => {
        if(socket){
            socket.on("getOnlineUsers", (users) => {
                setOnlineUsers(users);
            }); 
            return () => socket.off("getOnlineUsers");
        }
    }, [socket]);

    const value = {
        messages, users, selectedUser, onlineUsers, getUsers, getMessages, setMessages, sendMessages, setSelectedUser, unseenMessages, setUnseenMessages
    }

    return (
        <ChatContext.Provider value = {value}>
            {children}
        </ChatContext.Provider>
    )
}