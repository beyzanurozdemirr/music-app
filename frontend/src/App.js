import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { PlayerProvider } from './context/PlayerContext';
import PrivateRoute from './components/PrivateRoute';
import GuestRoute from './components/GuestRoute';
import Navbar from './components/Navbar';
import Player from './components/Player';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import AlbumDetail from './pages/AlbumDetail';
import ArtistDetail from './pages/ArtistDetail';
import Search from './pages/Search';
import Playlists from './pages/Playlists';
import PlaylistDetail from './pages/PlaylistDetail';
import Favorites from './pages/Favorites';
import NotFound from './pages/NotFound';

function AppLayout({ children }) {
    return (
        <>
            <Navbar />
            {children}
        </>
    );
}

function App() {
    return (
        <AuthProvider>
            <FavoritesProvider>
                <PlayerProvider>
                    <BrowserRouter>
                        <Routes>
                            <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
                            <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
                            <Route
                                path="/"
                                element={
                                    <PrivateRoute>
                                        <AppLayout><Home /></AppLayout>
                                    </PrivateRoute>
                                }
                            />
                            <Route
                                path="/albums/:id"
                                element={
                                    <PrivateRoute>
                                        <AppLayout><AlbumDetail /></AppLayout>
                                    </PrivateRoute>
                                }
                            />
                            <Route
                                path="/artists/:id"
                                element={
                                    <PrivateRoute>
                                        <AppLayout><ArtistDetail /></AppLayout>
                                    </PrivateRoute>
                                }
                            />
                            <Route
                                path="/search"
                                element={
                                    <PrivateRoute>
                                        <AppLayout><Search /></AppLayout>
                                    </PrivateRoute>
                                }
                            />
                            <Route
                                path="/playlists"
                                element={
                                    <PrivateRoute>
                                        <AppLayout><Playlists /></AppLayout>
                                    </PrivateRoute>
                                }
                            />
                            <Route
                                path="/playlists/:id"
                                element={
                                    <PrivateRoute>
                                        <AppLayout><PlaylistDetail /></AppLayout>
                                    </PrivateRoute>
                                }
                            />
                            <Route
                                path="/favorites"
                                element={
                                    <PrivateRoute>
                                        <AppLayout><Favorites /></AppLayout>
                                    </PrivateRoute>
                                }
                            />
                            <Route path="*" element={<NotFound />} />
                        </Routes>
                        <Player />
                    </BrowserRouter>
                </PlayerProvider>
            </FavoritesProvider>
        </AuthProvider>
    );
}

export default App;