import prisma from "../lib/prisma.js";

const getMyNotifications = async (req, res) => {
    try {
        const notifications = await prisma.notification.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: "desc" }, take: 30 });
        return res.json({ notifications, unreadCount: notifications.filter((item) => !item.readAt).length });
    } catch (error) { return res.status(500).json({ message: "Failed to fetch notifications" }); }
};

const markNotificationRead = async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ message: "Invalid notification ID" });
    try {
        const result = await prisma.notification.updateMany({ where: { id, userId: req.user.id, readAt: null }, data: { readAt: new Date() } });
        if (!result.count) return res.status(404).json({ message: "Unread notification not found" });
        return res.json({ message: "Notification marked as read" });
    } catch (error) { return res.status(500).json({ message: "Failed to update notification" }); }
};

export { getMyNotifications, markNotificationRead };
