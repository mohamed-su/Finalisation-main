package comite.demo.controller;

import comite.demo.entity.ProtocolFile;
import comite.demo.repository.ProtocolFileRepository;
import comite.demo.repository.ProtocolSubmissionRepository;
import comite.demo.service.SecureFileService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/files")
public class FileController {

    private static final Logger logger = LoggerFactory.getLogger(FileController.class);

    @Autowired
    private ProtocolFileRepository protocolFileRepository;

    @Autowired
    private ProtocolSubmissionRepository protocolSubmissionRepository;

    @Autowired
    private SecureFileService secureFileService;

    @GetMapping("/download/{fileId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETARY', 'PRESIDENT', 'COMMITTEE_MEMBER', 'RAPPORTEUR', 'RESEARCHER')")
    public ResponseEntity<Resource> downloadFile(@PathVariable Long fileId) {
        try {
            Optional<ProtocolFile> fileOptional = protocolFileRepository.findById(fileId);
            if (fileOptional.isEmpty()) {
                return ResponseEntity.notFound().build();
            }

            ProtocolFile protocolFile = fileOptional.get();
            byte[] fileContent = secureFileService.getFile(protocolFile.getFilePath());
            
            ByteArrayResource resource = new ByteArrayResource(fileContent);

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(protocolFile.getContentType()))
                    .header(HttpHeaders.CONTENT_DISPOSITION, 
                           "attachment; filename=\"" + protocolFile.getOriginalFileName() + "\"")
                    .contentLength(fileContent.length)
                    .body(resource);

        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/view/{fileId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETARY', 'PRESIDENT', 'COMMITTEE_MEMBER', 'RAPPORTEUR', 'RESEARCHER')")
    public ResponseEntity<Resource> viewFile(@PathVariable Long fileId) {
        try {
            Optional<ProtocolFile> fileOptional = protocolFileRepository.findById(fileId);
            if (fileOptional.isEmpty()) {
                return ResponseEntity.notFound().build();
            }

            ProtocolFile protocolFile = fileOptional.get();
            byte[] fileContent = secureFileService.getFile(protocolFile.getFilePath());
            
            ByteArrayResource resource = new ByteArrayResource(fileContent);

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(protocolFile.getContentType()))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline")
                    .contentLength(fileContent.length)
                    .body(resource);

        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/info/{fileId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETARY', 'PRESIDENT', 'COMMITTEE_MEMBER', 'RAPPORTEUR', 'RESEARCHER')")
    public ResponseEntity<?> getFileInfo(@PathVariable Long fileId) {
        Optional<ProtocolFile> fileOptional = protocolFileRepository.findById(fileId);
        if (fileOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        ProtocolFile file = fileOptional.get();
        return ResponseEntity.ok(new FileInfoResponse(
            file.getId(),
            file.getOriginalFileName(),
            file.getFileType().getDisplayName(),
            file.getFileSize(),
            file.getContentType(),
            file.getUploadedAt()
        ));
    }

    @GetMapping("/protocol/{protocolId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETARY', 'PRESIDENT', 'COMMITTEE_MEMBER', 'RAPPORTEUR', 'RESEARCHER')")
    public ResponseEntity<?> getProtocolFiles(@PathVariable Long protocolId) {
        try {
            var files = protocolFileRepository.findByProtocolId(protocolId);
            var fileInfos = files.stream()
                .map(file -> new FileInfoResponse(
                    file.getId(),
                    file.getOriginalFileName(),
                    file.getFileType().getDisplayName(),
                    file.getFileSize(),
                    file.getContentType(),
                    file.getUploadedAt()
                ))
                .toList();
            
            return ResponseEntity.ok(java.util.Map.of(
                "success", true,
                "files", fileInfos,
                "count", fileInfos.size()
            ));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(java.util.Map.of("success", false, "error", e.getMessage()));
        }
    }

    @GetMapping("/view-by-protocol/{protocolId}/{fileType}")
    @CrossOrigin(originPatterns = "*")
    public ResponseEntity<Resource> viewFileByType(@PathVariable Long protocolId, @PathVariable String fileType) {
        try {
            String fileName = getFileNameFromProtocol(protocolId, fileType);
            if (fileName == null || fileName.equals("Aucun")) {
                return ResponseEntity.notFound().build();
            }

            Path uploadsDir = secureFileService.getUploadDirectory().resolve("protocols").normalize();
            String actualFileName = findActualFile(uploadsDir, fileName, fileType);
            if (actualFileName == null) {
                return ResponseEntity.notFound().build();
            }

            Path filePath = uploadsDir.resolve(actualFileName).normalize();
            if (!filePath.startsWith(uploadsDir)) {
                return ResponseEntity.badRequest().build();
            }
            if (!Files.exists(filePath)) {
                return ResponseEntity.notFound().build();
            }

            byte[] fileContent = Files.readAllBytes(filePath);
            ByteArrayResource resource = new ByteArrayResource(fileContent);
            String contentType = getContentType(actualFileName);

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline")
                    .contentLength(fileContent.length)
                    .body(resource);

        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }
    
    private String getFileNameFromProtocol(Long protocolId, String fileType) {
        try {
            var protocol = protocolSubmissionRepository.findById(protocolId);
            if (protocol.isEmpty()) {
                return null;
            }
            
            var p = protocol.get();
            switch (fileType.toLowerCase()) {
                case "protocol":
                    return p.getProtocolFileName();
                case "consent":
                    return p.getConsentFormFileName();
                case "cv":
                    return p.getCvFilesNames();
                case "receipt":
                    return p.getPaymentReceiptFileName();
                case "president_letter":
                    return p.getPresidentLetterFileName();
                case "information_notice":
                    return p.getInformationNoticeFileName();
                case "informed_consent":
                    return p.getInformedConsentFileName();
                case "chronogram":
                    return p.getChronogramFileName();
                case "detailed_budget":
                    return p.getDetailedBudgetFileName();
                case "evaluation_report":
                    return p.getEvaluationReportFileName();
                default:
                    return null;
            }
        } catch (Exception e) {
            return null;
        }
    }
    
    private String findActualFile(Path uploadsDir, String storedFileName, String fileType) {
        try {
            if (!Files.exists(uploadsDir)) return null;
            if (storedFileName == null || storedFileName.equals("Aucun")) return null;

            // Recherche exacte par le nom stocké en base (nom unique)
            Path exactPath = uploadsDir.resolve(storedFileName).normalize();
            if (exactPath.startsWith(uploadsDir) && Files.exists(exactPath)) {
                return storedFileName;
            }

            // Fallback: chercher par contenu du nom (compatibilité anciens enregistrements)
            List<String> allFiles = Files.list(uploadsDir)
                .map(p -> p.getFileName().toString())
                .collect(java.util.stream.Collectors.toList());

            // Chercher un fichier dont le nom contient le nom stocké
            String nameWithoutExt = storedFileName.contains(".")
                ? storedFileName.substring(0, storedFileName.lastIndexOf("."))
                : storedFileName;

            return allFiles.stream()
                .filter(n -> n.equals(storedFileName) || n.contains(nameWithoutExt))
                .findFirst().orElse(null);

        } catch (Exception e) {
            logger.error("Error finding file: {}", storedFileName, e);
            return null;
        }
    }
    
    private String getContentType(String fileName) {
        if (fileName == null) return "application/octet-stream";
        
        String lower = fileName.toLowerCase(java.util.Locale.ROOT);
        if (lower.endsWith(".pdf")) return "application/pdf";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".doc")) return "application/msword";
        if (lower.endsWith(".docx")) return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
        return "application/octet-stream";
    }

    private boolean matchesFileType(ProtocolFile.FileType fileType, String typeString) {
        switch (typeString.toLowerCase()) {
            case "protocol":
                return fileType == ProtocolFile.FileType.PROTOCOL_DOCUMENT;
            case "consent":
                return fileType == ProtocolFile.FileType.CONSENT_FORM;
            case "cv":
                return fileType == ProtocolFile.FileType.CV_INVESTIGATOR;
            case "receipt":
                return fileType == ProtocolFile.FileType.PAYMENT_RECEIPT;
            case "president_letter":
                return fileType == ProtocolFile.FileType.PRESIDENT_LETTER;
            case "information_notice":
                return fileType == ProtocolFile.FileType.INFORMATION_NOTICE;
            case "informed_consent":
                return fileType == ProtocolFile.FileType.INFORMED_CONSENT;
            case "chronogram":
                return fileType == ProtocolFile.FileType.CHRONOGRAM;
            case "detailed_budget":
                return fileType == ProtocolFile.FileType.DETAILED_BUDGET;
            case "evaluation_report":
                return fileType == ProtocolFile.FileType.EVALUATION_REPORT;
            default:
                return false;
        }
    }

    public static class FileInfoResponse {
        public Long id;
        public String originalFileName;
        public String fileType;
        public Long fileSize;
        public String contentType;
        public java.time.LocalDateTime uploadedAt;

        public FileInfoResponse(Long id, String originalFileName, String fileType, 
                              Long fileSize, String contentType, java.time.LocalDateTime uploadedAt) {
            this.id = id;
            this.originalFileName = originalFileName;
            this.fileType = fileType;
            this.fileSize = fileSize;
            this.contentType = contentType;
            this.uploadedAt = uploadedAt;
        }
    }
}