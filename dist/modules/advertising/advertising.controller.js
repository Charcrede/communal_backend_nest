"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdvertisingController = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const class_validator_1 = require("class-validator");
const typeorm_2 = require("typeorm");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const admin_role_guard_1 = require("../auth/guards/admin-role.guard");
const advertisement_entity_1 = require("./advertisement.entity");
class AdvertisementInput {
}
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MaxLength)(150),
    __metadata("design:type", String)
], AdvertisementInput.prototype, "title", void 0);
__decorate([
    (0, class_validator_1.IsUrl)({ protocols: ['http', 'https'], require_protocol: true, disallow_auth: true }),
    (0, class_validator_1.MaxLength)(1500),
    __metadata("design:type", String)
], AdvertisementInput.prototype, "image_url", void 0);
__decorate([
    (0, class_validator_1.IsUrl)({ protocols: ['http', 'https'], require_protocol: true, disallow_auth: true }),
    (0, class_validator_1.MaxLength)(1500),
    __metadata("design:type", String)
], AdvertisementInput.prototype, "target_url", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayNotEmpty)(),
    (0, class_validator_1.ArrayUnique)(),
    (0, class_validator_1.IsIn)(advertisement_entity_1.adPlacements, { each: true }),
    __metadata("design:type", Array)
], AdvertisementInput.prototype, "placements", void 0);
__decorate([
    (0, class_validator_1.IsDateString)({ strict: true }),
    __metadata("design:type", String)
], AdvertisementInput.prototype, "starts_at", void 0);
__decorate([
    (0, class_validator_1.IsDateString)({ strict: true }),
    __metadata("design:type", String)
], AdvertisementInput.prototype, "ends_at", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], AdvertisementInput.prototype, "enabled", void 0);
let AdvertisingController = class AdvertisingController {
    constructor(ads) {
        this.ads = ads;
    }
    active() {
        const now = new Date();
        return this.ads.find({
            select: ['id', 'title', 'image_url', 'target_url', 'placements', 'starts_at', 'ends_at'],
            where: { enabled: true, starts_at: (0, typeorm_2.LessThanOrEqual)(now), ends_at: (0, typeorm_2.MoreThan)(now) },
            order: { starts_at: 'DESC', id: 'ASC' },
        });
    }
    list() {
        return this.ads.find({ order: { created_at: 'DESC', id: 'ASC' } });
    }
    create(input) {
        return this.ads.save(this.ads.create(this.fields(input)));
    }
    async update(id, input) {
        const fields = this.fields(input);
        const ad = await this.ads.preload({ id, ...fields });
        if (!ad)
            throw new common_1.NotFoundException('Publicité introuvable.');
        return this.ads.save(ad);
    }
    fields(input) {
        const title = input.title.trim();
        const starts_at = new Date(input.starts_at);
        const ends_at = new Date(input.ends_at);
        if (!title)
            throw new common_1.BadRequestException('Indiquez un nom pour la campagne.');
        if (ends_at <= starts_at)
            throw new common_1.BadRequestException('La fin doit suivre le début de la campagne.');
        return { ...input, title, starts_at, ends_at };
    }
};
exports.AdvertisingController = AdvertisingController;
__decorate([
    (0, common_1.Get)('active'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdvertisingController.prototype, "active", null);
__decorate([
    (0, common_1.Get)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, admin_role_guard_1.AdminRoleGuard),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdvertisingController.prototype, "list", null);
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, admin_role_guard_1.AdminRoleGuard),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [AdvertisementInput]),
    __metadata("design:returntype", void 0)
], AdvertisingController.prototype, "create", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, admin_role_guard_1.AdminRoleGuard),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, AdvertisementInput]),
    __metadata("design:returntype", Promise)
], AdvertisingController.prototype, "update", null);
exports.AdvertisingController = AdvertisingController = __decorate([
    (0, common_1.Controller)('advertising'),
    __param(0, (0, typeorm_1.InjectRepository)(advertisement_entity_1.Advertisement)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], AdvertisingController);
//# sourceMappingURL=advertising.controller.js.map