import { Suspense, lazy } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AuthTriggerProvider } from "@/components/auth/AuthTrigger";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { WalletProvider } from "@/contexts/WalletContext";
import { Loader2 } from "lucide-react";

// Lazy-loaded pages
const Index = lazy(() => import("./pages/Index"));
const Landing = lazy(() => import("./pages/Landing"));
const Auth = lazy(() => import("./pages/Auth"));
const CreatorProfile = lazy(() => import("./pages/CreatorProfile"));
const Discover = lazy(() => import("./pages/Discover"));
const Inbox = lazy(() => import("./pages/Inbox"));
const Profile = lazy(() => import("./pages/Profile"));
const Wallet = lazy(() => import("./pages/Wallet"));
const Create = lazy(() => import("./pages/Create"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Notifications = lazy(() => import("./pages/Notifications"));
const Settings = lazy(() => import("./pages/Settings"));
const PostDetail = lazy(() => import("./pages/PostDetail"));
const BecomeCreator = lazy(() => import("./pages/BecomeCreator"));
const Onboarding = lazy(() => import("./pages/Onboarding"));
const EditProfile = lazy(() => import("./pages/EditProfile"));
const KycVerification = lazy(() => import("./pages/KycVerification"));
const Documentation = lazy(() => import("./pages/info/Documentation"));
const Admin = lazy(() => import("./pages/Admin"));
const AdminAuth = lazy(() => import("./pages/AdminAuth"));
const Blog = lazy(() => import("./pages/info/Blog"));
const NotFound = lazy(() => import("./pages/NotFound"));

// Info pages lazy
const Terms = lazy(() => import("./pages/info/Terms"));
const Privacy = lazy(() => import("./pages/info/Privacy"));
const Cookies = lazy(() => import("./pages/info/Cookies"));
const About = lazy(() => import("./pages/info/About"));
const CommunityGuidelines = lazy(() => import("./pages/info/CommunityGuidelines"));
const FAQ = lazy(() => import("./pages/info/FAQ"));
const Contact = lazy(() => import("./pages/info/Contact"));
const CreatorGuide = lazy(() => import("./pages/info/CreatorGuide"));
const FanGuide = lazy(() => import("./pages/info/FanGuide"));

const PageLoader = () => (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <Loader2 className="h-8 w-8 animate-spin text-primary" />
  </div>
);

const queryClient = new QueryClient();

// Helper component for root route
const HomeRouteSelector = () => {
  const { user, loading } = useAuth();
  
  if (loading) return <PageLoader />;
  return user ? <Index /> : <Landing />;
};

const App = () => (
  <ThemeProvider>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AuthTriggerProvider>
              <WalletProvider>
                <Suspense fallback={<PageLoader />}>
                  <Routes>
                    {/* Public routes — accessible without login */}
                    <Route 
                      path="/" 
                      element={
                        <HomeRouteSelector />
                      } 
                    />
                    <Route path="/landing" element={<Landing />} />
                    <Route path="/auth" element={<Auth />} />
                    <Route path="/discover" element={<Discover />} />
                    <Route path="/creator/:id" element={<CreatorProfile />} />
                    <Route path="/post/:id" element={<PostDetail />} />
                    <Route path="/help" element={<Documentation />} />

                    {/* Info pages — public */}
                    <Route path="/terms" element={<Terms />} />
                    <Route path="/privacy" element={<Privacy />} />
                    <Route path="/cookies" element={<Cookies />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/community-guidelines" element={<CommunityGuidelines />} />
                    <Route path="/faq" element={<FAQ />} />
                    <Route path="/contact" element={<Contact />} />
                    <Route path="/guide/creator" element={<CreatorGuide />} />
                    <Route path="/guide/fan" element={<FanGuide />} />
                    <Route path="/blog" element={<Blog />} />
                    
                    {/* Protected routes — require login */}
                    <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
                    <Route path="/inbox" element={<ProtectedRoute><Inbox /></ProtectedRoute>} />
                    <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                    <Route path="/wallet" element={<ProtectedRoute><Wallet /></ProtectedRoute>} />
                    <Route path="/create" element={<ProtectedRoute requireCreator><Create /></ProtectedRoute>} />
                    <Route path="/dashboard" element={<ProtectedRoute requireCreator><Dashboard /></ProtectedRoute>} />
                    <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
                    <Route path="/edit-profile" element={<ProtectedRoute><EditProfile /></ProtectedRoute>} />
                    <Route path="/verify" element={<ProtectedRoute><KycVerification /></ProtectedRoute>} />
                    <Route path="/become-creator" element={<ProtectedRoute><BecomeCreator /></ProtectedRoute>} />
                    <Route path="/onboarding" element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />
                    
                    {/* Stealth Admin Portal */}
                    <Route path="/yanga-hq-access-772" element={<AdminAuth />} />
                    <Route path="/yanga-hq-access-772/dashboard" element={<ProtectedRoute requireAdmin><Admin /></ProtectedRoute>} />
                    
                    {/* Catch all /admin attempts and show NotFound or redirect */}
                    <Route path="/admin" element={<NotFound />} />
                    
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </Suspense>
              </WalletProvider>
            </AuthTriggerProvider>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  </ThemeProvider>
);

export default App;
