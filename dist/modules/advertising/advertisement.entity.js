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
Object.defineProperty(exports, "__esModule", { value: true });
exports.Advertisement = exports.adPlacements = void 0;
const typeorm_1 = require("typeorm");
const base_entity_1 = require("../../common/entities/base.entity");
exports.adPlacements = ['home-top', 'home-feed', 'rubric', 'article-top', 'article-end'];
let Advertisement = class Advertisement extends base_entity_1.BaseEntity {
};
exports.Advertisement = Advertisement;
__decorate([
    (0, typeorm_1.Column)({ length: 150 }),
    __metadata("design:type", String)
], Advertisement.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 1500 }),
    __metadata("design:type", String)
], Advertisement.prototype, "image_url", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 1500 }),
    __metadata("design:type", String)
], Advertisement.prototype, "target_url", void 0);
__decorate([
    (0, typeorm_1.Column)('simple-json'),
    __metadata("design:type", Array)
], Advertisement.prototype, "placements", void 0);
__decorate([
    (0, typeorm_1.Column)('datetime'),
    __metadata("design:type", Date)
], Advertisement.prototype, "starts_at", void 0);
__decorate([
    (0, typeorm_1.Column)('datetime'),
    __metadata("design:type", Date)
], Advertisement.prototype, "ends_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: true }),
    __metadata("design:type", Boolean)
], Advertisement.prototype, "enabled", void 0);
exports.Advertisement = Advertisement = __decorate([
    (0, typeorm_1.Entity)('advertisements'),
    (0, typeorm_1.Index)('IDX_ads_window', ['enabled', 'starts_at', 'ends_at'])
], Advertisement);
//# sourceMappingURL=advertisement.entity.js.map