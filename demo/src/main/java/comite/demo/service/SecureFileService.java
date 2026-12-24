package comite.demo.service;

import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@Service
public class SecureFileService {

    private static final Logger logger = LoggerFactory.getLogger(SecureFileService.class);

    private final Path uploadDirectory;

    private static final List<String> ALLOWED_EXTENSIONS = Arrays.asList(
        ".pdf", ".doc", ".docx", ".txt", ".jpg", ".jpeg", ".png"
    );
    private static final long MAX_FILE_SIZE = 50L * 1024 * 1024; // 50MB

    public SecureFileService(@Value("${app.upload.dir:uploads}") String uploadDir) {
        this.uploadDirectory = resolveUploadDirectory(uploadDir);
    }

    private Path resolveUploadDirectory(String uploadDir) {
        // Try configured path first, then fallbacks
        List<Path> candidates = Arrays.asList(
            Paths.get(uploadDir).toAbsolutePath().normalize(),
            Paths.get(System.getProperty("user.home"), "uploads").toAbsolutePath().normalize(),
            Paths.get(System.getProperty("java.io.tmpdir"), "comite-uploads").toAbsolutePath().normalize()
        );
        for (Path candidate : candidates) {
            try {
                Files.createDirectories(candidate);
                if (Files.isWritable(candidate)) {
                    logger.info("Using upload directory: {}", candidate);
                    return candidate;
                }
            } catch (IOException e) {
                logger.warn("Cannot use upload directory {}: {}", candidate, e.getMessage());
            }
        }
        throw new RuntimeException("No writable upload directory found. Tried: " + candidates);
    }

    @PostConstruct
    public void init() {
        ensureDirectoryExists(uploadDirectory.resolve("protocols"));
        ensureDirectoryExists(uploadDirectory.resolve("evaluation-grids"));
        logger.info("Upload directories ready under: {}", uploadDirectory);
    }

    public String saveFile(MultipartFile file, String category) throws FileOperationException {
        validateFile(file);

        try {
            Path categoryPath = uploadDirectory.resolve(category).normalize();

            // Security: prevent path traversal
            if (!categoryPath.startsWith(uploadDirectory)) {
                throw new FileOperationException("Invalid category path");
            }

            ensureDirectoryExists(categoryPath);

            String uniqueFilename = buildUniqueFilename(file.getOriginalFilename(), category);
            Path targetPath = categoryPath.resolve(uniqueFilename).normalize();

            if (!targetPath.startsWith(uploadDirectory)) {
                throw new FileOperationException("Path traversal attempt detected");
            }

            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);
            logger.info("File saved: {}", targetPath);
            return targetPath.toString();

        } catch (IOException e) {
            logger.error("Failed to save file: {}", file.getOriginalFilename(), e);
            throw new FileOperationException("Failed to save file: " + e.getMessage(), e);
        }
    }

    public byte[] getFile(String filePath) throws FileOperationException {
        try {
            Path path = Paths.get(filePath).toAbsolutePath().normalize();

            if (!path.startsWith(uploadDirectory)) {
                logger.warn("Path traversal attempt: {}", filePath);
                throw new FileOperationException("Access denied");
            }

            if (!Files.exists(path)) {
                throw new FileOperationException("File not found: " + filePath);
            }

            return Files.readAllBytes(path);

        } catch (IOException e) {
            logger.error("Failed to read file: {}", filePath, e);
            throw new FileOperationException("Failed to read file", e);
        }
    }

    public boolean deleteFile(String filePath) {
        try {
            Path path = Paths.get(filePath).toAbsolutePath().normalize();

            if (!path.startsWith(uploadDirectory)) {
                logger.warn("Path traversal attempt in delete: {}", filePath);
                return false;
            }

            return Files.deleteIfExists(path);

        } catch (IOException e) {
            logger.error("Failed to delete file: {}", filePath, e);
            return false;
        }
    }

    public Path getUploadDirectory() {
        return uploadDirectory;
    }

    private void validateFile(MultipartFile file) throws FileOperationException {
        if (file == null || file.isEmpty()) {
            throw new FileOperationException("File is empty");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new FileOperationException("File size exceeds 50MB limit");
        }

        String filename = file.getOriginalFilename();
        if (filename == null || filename.trim().isEmpty()) {
            throw new FileOperationException("Invalid filename");
        }

        String extension = getFileExtension(filename);
        if (!ALLOWED_EXTENSIONS.contains(extension.toLowerCase())) {
            throw new FileOperationException("File type not allowed: " + extension);
        }
    }

    private String buildUniqueFilename(String originalFilename, String prefix) {
        if (originalFilename == null) originalFilename = "unknown";
        String sanitized = originalFilename.replaceAll("[^a-zA-Z0-9._\\-\\s]", "_");
        return prefix + "_" + UUID.randomUUID() + "_" + sanitized;
    }

    private String getFileExtension(String filename) {
        int lastDot = filename.lastIndexOf('.');
        return lastDot > 0 ? filename.substring(lastDot) : "";
    }

    private void ensureDirectoryExists(Path dir) {
        try {
            if (!Files.exists(dir)) {
                Files.createDirectories(dir);
                logger.info("Created directory: {}", dir);
            } else if (!Files.isDirectory(dir)) {
                throw new RuntimeException("Path exists but is not a directory: " + dir);
            }
        } catch (IOException e) {
            logger.error("Failed to create directory: {}", dir, e);
            throw new RuntimeException(
                "Cannot create upload directory: " + dir +
                ". Run: sudo mkdir -p " + dir + " && sudo chown $(whoami) " + dir, e);
        }
    }

    private void checkWritable(Path dir) {
        if (!Files.isWritable(dir)) {
            throw new RuntimeException(
                "Upload directory is not writable: " + dir +
                ". Run: sudo chown -R $(whoami) " + dir + " && sudo chmod -R 755 " + dir);
        }
    }

    public static class FileOperationException extends Exception {
        public FileOperationException(String message) { super(message); }
        public FileOperationException(String message, Throwable cause) { super(message, cause); }
    }
}
