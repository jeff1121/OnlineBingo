// shared/types/game.ts
// 遊戲狀態和實體類型定義
/**
 * 遊戲狀態列舉
 */
export var GameStatus;
(function (GameStatus) {
    GameStatus["WAITING"] = "waiting";
    GameStatus["COUNTDOWN"] = "countdown";
    GameStatus["PLAYING"] = "playing";
    GameStatus["FINISHED"] = "finished"; // 遊戲結束
})(GameStatus || (GameStatus = {}));
//# sourceMappingURL=game.js.map