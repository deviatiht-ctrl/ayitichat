const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

// Estrikti pou jere moun ki nan keu (waiting queues)
// Nou gen yon keu pou chak depatman ak yon keu global
const queues = {
    'Artibonite': [],
    'Centre': [],
    'Grand\'Anse': [],
    'Nippes': [],
    'Nord': [],
    'Nord-Est': [],
    'Nord-Ouest': [],
    'Ouest': [],
    'Sud': [],
    'Sud-Est': [],
    'Dyaspora': [],
    'Global': []
};

// Pou swiv kiyès ki konekte ak kiyès
const activeConnections = new Map();

// Pou jere rapò (reports)
const reports = new Map();

io.on('connection', (socket) => {
    console.log('Yon itilizatè konekte:', socket.id);
    
    // Voye kantite moun online bay tout moun
    io.emit('onlineCount', io.engine.clientsCount);

    socket.on('joinQueue', (department) => {
        socket.department = department || 'Global';
        findPartner(socket);
    });

    socket.on('signal', (data) => {
        const targetId = activeConnections.get(socket.id);
        if (targetId) {
            io.to(targetId).emit('signal', {
                from: socket.id,
                signal: data.signal
            });
        }
    });

    socket.on('sendMessage', (message) => {
        const targetId = activeConnections.get(socket.id);
        if (targetId) {
            io.to(targetId).emit('receiveMessage', {
                from: socket.id,
                text: message
            });
        }
    });

    socket.on('nextPartner', () => {
        disconnectPartner(socket);
        findPartner(socket);
    });

    socket.on('reportUser', () => {
        const targetId = activeConnections.get(socket.id);
        if (targetId) {
            let userReports = (reports.get(targetId) || 0) + 1;
            reports.set(targetId, userReports);
            
            if (userReports >= 3) {
                // Dekonekte itilizatè a si li gen 3 rapò
                io.to(targetId).emit('banned');
                const targetSocket = io.sockets.sockets.get(targetId);
                if (targetSocket) targetSocket.disconnect();
                console.log(`Itilizatè ${targetId} bann paske li gen twòp rapò.`);
            }
            
            disconnectPartner(socket);
            findPartner(socket);
        }
    });

    socket.on('disconnect', () => {
        disconnectPartner(socket);
        removeFromQueues(socket.id);
        io.emit('onlineCount', io.engine.clientsCount);
        console.log('Itilizatè dekonekte:', socket.id);
    });

    function findPartner(socket) {
        removeFromQueues(socket.id);
        
        const dept = socket.department;
        
        // 1. Eseye jwenn yon moun nan menm depatman an
        if (dept !== 'Global' && queues[dept].length > 0) {
            connectUsers(socket, queues[dept].shift());
        } 
        // 2. Si se global oswa pa gen moun nan depatman an, tann 5 segonn
        else {
            queues[dept].push(socket);
            
            // Apre 5 segonn, si toujou nan keu depatman an, mete l nan Global
            if (dept !== 'Global') {
                setTimeout(() => {
                    if (isInQueue(socket.id, dept)) {
                        removeFromQueues(socket.id);
                        // Eseye jwenn nenpòt moun nan global
                        if (queues['Global'].length > 0) {
                            connectUsers(socket, queues['Global'].shift());
                        } else {
                            queues['Global'].push(socket);
                        }
                    }
                }, 5000);
            } else {
                // Si se Global deja, gade si gen lòt moun nan Global
                if (queues['Global'].length > 1) {
                    // Sa a pa sipoze rive si nou shift() asandant, 
                    // menm lojik la aplike
                }
            }
        }
    }

    function connectUsers(socket1, socket2) {
        if (!socket1 || !socket2) return;
        
        activeConnections.set(socket1.id, socket2.id);
        activeConnections.set(socket2.id, socket1.id);
        
        socket1.emit('partnerFound', { partnerId: socket2.id, location: socket2.department });
        socket2.emit('partnerFound', { partnerId: socket1.id, location: socket1.department });
        
        console.log(`Koneksyon kreye ant ${socket1.id} ak ${socket2.id}`);
    }

    function disconnectPartner(socket) {
        const partnerId = activeConnections.get(socket.id);
        if (partnerId) {
            io.to(partnerId).emit('partnerDisconnected');
            activeConnections.delete(socket.id);
            activeConnections.delete(partnerId);
        }
    }

    function removeFromQueues(socketId) {
        for (let dept in queues) {
            queues[dept] = queues[dept].filter(s => s.id !== socketId);
        }
    }

    function isInQueue(socketId, dept) {
        return queues[dept].some(s => s.id === socketId);
    }
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Sèvè a ap kouri sou pòt ${PORT}`);
});
