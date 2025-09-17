import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Upload, AlertCircle, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { parseCSV } from "@/lib/csv-utils";

interface CSVImportProps {
  expectedHeaders: string[];
  endpoint: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function CSVImport({
  expectedHeaders,
  endpoint,
  onSuccess,
  onCancel,
}: CSVImportProps) {
  const [file, setFile] = useState<File | null>(null);
  const [parseResult, setParseResult] = useState<{ data: any[]; errors: string[] } | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const { toast } = useToast();

  const uploadMutation = useMutation({
    mutationFn: async (data: any[]) => {
      setUploadProgress(0);
      
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90));
      }, 100);
      
      try {
        await apiRequest("POST", endpoint, data);
        setUploadProgress(100);
        clearInterval(progressInterval);
      } catch (error) {
        clearInterval(progressInterval);
        throw error;
      }
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: `Successfully imported ${parseResult?.data.length || 0} records`,
      });
      onSuccess();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
      setUploadProgress(0);
    },
  });

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    if (selectedFile.type !== "text/csv" && !selectedFile.name.endsWith(".csv")) {
      toast({
        title: "Error",
        description: "Please select a CSV file",
        variant: "destructive",
      });
      return;
    }

    setFile(selectedFile);

    try {
      const result = await parseCSV(selectedFile, expectedHeaders);
      setParseResult(result);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to parse CSV file",
        variant: "destructive",
      });
    }
  };

  const handleUpload = () => {
    if (parseResult?.data) {
      uploadMutation.mutate(parseResult.data);
    }
  };

  return (
    <div className="space-y-4" data-testid="csv-import">
      <div className="text-sm text-muted-foreground">
        <p className="mb-2">Expected CSV columns:</p>
        <div className="flex flex-wrap gap-1">
          {expectedHeaders.map((header) => (
            <span
              key={header}
              className="px-2 py-1 bg-muted rounded text-xs font-mono"
            >
              {header}
            </span>
          ))}
        </div>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-lg p-6">
            <Upload className="h-12 w-12 text-muted-foreground mb-4" />
            <div className="text-center">
              <p className="text-sm font-medium text-foreground mb-2">
                Choose a CSV file to upload
              </p>
              <p className="text-xs text-muted-foreground mb-4">
                CSV files up to 10MB are supported
              </p>
              <input
                type="file"
                accept=".csv"
                onChange={handleFileSelect}
                className="hidden"
                id="csv-file-input"
                data-testid="input-csv-file"
              />
              <label htmlFor="csv-file-input">
                <Button variant="outline" asChild>
                  <span>Select File</span>
                </Button>
              </label>
            </div>
          </div>

          {file && (
            <div className="mt-4">
              <p className="text-sm text-foreground">
                Selected file: <span className="font-medium">{file.name}</span>
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {parseResult && (
        <div className="space-y-4">
          {parseResult.errors.length > 0 && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <div className="space-y-1">
                  <p className="font-medium">Validation Errors:</p>
                  <ul className="list-disc list-inside text-sm">
                    {parseResult.errors.slice(0, 5).map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                    {parseResult.errors.length > 5 && (
                      <li>... and {parseResult.errors.length - 5} more errors</li>
                    )}
                  </ul>
                </div>
              </AlertDescription>
            </Alert>
          )}

          {parseResult.data.length > 0 && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                Successfully parsed {parseResult.data.length} records. 
                {parseResult.errors.length === 0 && " Ready to import!"}
              </AlertDescription>
            </Alert>
          )}
        </div>
      )}

      {uploadMutation.isPending && (
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Uploading...</span>
            <span>{uploadProgress}%</span>
          </div>
          <Progress value={uploadProgress} />
        </div>
      )}

      <div className="flex justify-end space-x-3">
        <Button variant="outline" onClick={onCancel} data-testid="button-cancel-import">
          Cancel
        </Button>
        <Button
          onClick={handleUpload}
          disabled={!parseResult?.data.length || parseResult.errors.length > 0 || uploadMutation.isPending}
          data-testid="button-import"
        >
          {uploadMutation.isPending ? "Importing..." : `Import ${parseResult?.data.length || 0} Records`}
        </Button>
      </div>
    </div>
  );
}
