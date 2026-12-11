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
exports.HomeSelection = void 0;
const typeorm_1 = require("typeorm");
let HomeSelection = class HomeSelection {
};
exports.HomeSelection = HomeSelection;
__decorate([
    (0, typeorm_1.PrimaryColumn)({ type: 'varchar', length: 12 }),
    __metadata("design:type", String)
], HomeSelection.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)('simple-json'),
    __metadata("design:type", Array)
], HomeSelection.prototype, "article_ids", void 0);
exports.HomeSelection = HomeSelection = __decorate([
    (0, typeorm_1.Entity)('home_selection')
], HomeSelection);
//# sourceMappingURL=home-selection.entity.js.map