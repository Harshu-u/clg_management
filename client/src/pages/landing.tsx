import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GraduationCap, Users, BookOpen, Calendar } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold">
                CMS
              </div>
              <h1 className="text-xl font-bold text-foreground">College Management System</h1>
            </div>
            <Button 
              onClick={() => window.location.href = '/api/login'}
              className="btn-primary"
              data-testid="button-login"
            >
              Sign In
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-6">
        <div className="container mx-auto text-center">
          <h2 className="text-4xl font-bold text-foreground mb-6">
            Streamline Your College Operations
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Comprehensive management system for students, faculty, courses, and administrative tasks. 
            Everything you need to run your institution efficiently.
          </p>
          <Button 
            onClick={() => window.location.href = '/api/login'}
            size="lg"
            className="btn-primary text-lg px-8 py-3"
            data-testid="button-get-started"
          >
            Get Started
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-6 bg-muted/50">
        <div className="container mx-auto">
          <h3 className="text-3xl font-bold text-center text-foreground mb-12">
            Powerful Features for Modern Education
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="stat-card" data-testid="card-feature-students">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <GraduationCap className="text-blue-600 text-xl" />
                </div>
                <h4 className="font-semibold text-foreground mb-2">Student Management</h4>
                <p className="text-sm text-muted-foreground">
                  Complete student lifecycle management with profiles, enrollment, and academic tracking.
                </p>
              </CardContent>
            </Card>

            <Card className="stat-card" data-testid="card-feature-faculty">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Users className="text-green-600 text-xl" />
                </div>
                <h4 className="font-semibold text-foreground mb-2">Faculty Management</h4>
                <p className="text-sm text-muted-foreground">
                  Manage faculty profiles, course assignments, and performance tracking.
                </p>
              </CardContent>
            </Card>

            <Card className="stat-card" data-testid="card-feature-academics">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <BookOpen className="text-purple-600 text-xl" />
                </div>
                <h4 className="font-semibold text-foreground mb-2">Academic Operations</h4>
                <p className="text-sm text-muted-foreground">
                  Course management, timetables, attendance tracking, and examination systems.
                </p>
              </CardContent>
            </Card>

            <Card className="stat-card" data-testid="card-feature-admin">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Calendar className="text-orange-600 text-xl" />
                </div>
                <h4 className="font-semibold text-foreground mb-2">Administrative Tools</h4>
                <p className="text-sm text-muted-foreground">
                  Library, fees, hostel, transport, and sports equipment management.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="container mx-auto text-center">
          <h3 className="text-3xl font-bold text-foreground mb-6">
            Ready to Transform Your Institution?
          </h3>
          <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto">
            Join hundreds of educational institutions using our platform to streamline their operations.
          </p>
          <Button 
            onClick={() => window.location.href = '/api/login'}
            size="lg"
            className="btn-primary text-lg px-8 py-3"
            data-testid="button-start-free"
          >
            Start Free Trial
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-6">
        <div className="container mx-auto text-center">
          <p className="text-muted-foreground">
            © 2024 College Management System. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
