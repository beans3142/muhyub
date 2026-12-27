// scripts/generators/gen_genre_prompts.js가 src/data/events/genrelinks.json에서 생성한다.
(function (G) {
G.GENRE_LINKS = [
  {
    "id": "escort_code",
    "n": "표국 쟁자수의 집",
    "career": "military",
    "wealth": 0,
    "status": "양민",
    "martial": true,
    "saga": {
      "escortFrame": 4
    },
    "trait": {
      "n": "길 위의 약속",
      "e": "지략 판정 +5",
      "fx": {
        "check": {
          "지략": 5
        }
      }
    },
    "scene": {
      "n": "표국의 암어",
      "src": "유람",
      "who": "표국의 연락책",
      "inspect": {
        "c": "지략",
        "dc": 55
      },
      "variants": [
        {
          "clue": "국주가 유출을 막으려고 이번 달 암어를 바꿨다. 밀봉 지시서가 장부와 맞는다.",
          "ch": [
            {
              "t": "화물을 인계한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "wealth+8",
                "fame+20"
              ],
              "bad": []
            },
            {
              "t": "증거를 들어 상대를 추궁한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "bond-5"
              ],
              "bad": []
            },
            {
              "t": "화물을 지키고 정식 연락을 기다린다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "grow:지략"
              ],
              "bad": []
            }
          ]
        },
        {
          "clue": "도장이 뒤집혀 새겨졌고, 암어를 배운 옛 쟁자수의 서명이 없다.",
          "ch": [
            {
              "t": "화물을 인계한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "wealth-12",
                "infamy+20"
              ],
              "bad": []
            },
            {
              "t": "증거를 들어 상대를 추궁한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "fame+30",
                "real+10"
              ],
              "bad": []
            },
            {
              "t": "화물을 지키고 정식 연락을 기다린다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "grow:지략"
              ],
              "bad": []
            }
          ]
        }
      ],
      "s": "산길의 무인이 표국 암어를 대며 화물을 넘기라 한다. 구결의 마지막 마디가 네 기억과 다르다."
    },
    "visual": {
      "origin": "weathered escort scout, patched short travel jacket, small cloth pennant with no text, rope belt, sealed wooden cargo box",
      "trait": "repaired cloth pennant at the belt, no readable insignia",
      "scene": "a mountain trade road with a covered cargo cart and a waiting martial traveller",
      "birth": "a child raised in an escort household, oversized patched cotton jacket, cloth boots, holding a small cloth pennant without symbols"
    }
  },
  {
    "id": "river_pass",
    "n": "나루터 뱃사공의 집",
    "career": "fisher",
    "wealth": 0,
    "status": "양민",
    "martial": false,
    "saga": {
      "hometown": 2
    },
    "trait": {
      "n": "물길의 눈",
      "e": "생존 판정 +5",
      "fx": {
        "check": {
          "생존": 5
        }
      }
    },
    "scene": {
      "n": "수로의 통행패",
      "src": "유람",
      "who": "나루의 통행패 장수",
      "inspect": {
        "c": "학식",
        "dc": 55
      },
      "variants": [
        {
          "clue": "수문 공사로 임시 우회선을 쓰며 관인이 찍힌 한시 요금표가 있다.",
          "ch": [
            {
              "t": "통행료를 낸다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "wealth-2",
                "real+5"
              ],
              "bad": []
            },
            {
              "t": "공고와 장부를 내밀어 항의한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "bond-5"
              ],
              "bad": []
            },
            {
              "t": "다른 나루를 찾는다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "time-1"
              ],
              "bad": []
            }
          ]
        },
        {
          "clue": "공고의 기한이 지난 뒤에도 같은 돈을 걷고 있다.",
          "ch": [
            {
              "t": "통행료를 낸다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "wealth-5"
              ],
              "bad": []
            },
            {
              "t": "공고와 장부를 내밀어 항의한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "wealth+2",
                "fame+20"
              ],
              "bad": []
            },
            {
              "t": "다른 나루를 찾는다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "time-1"
              ],
              "bad": []
            }
          ]
        }
      ],
      "s": "새 통행패를 사야 건널 수 있다는 자가 나루를 막았다."
    },
    "visual": {
      "origin": "river boatman with rope-worn palms, bamboo rain hat, faded blue cotton clothes, wooden oar, folded toll receipt",
      "trait": "water-worn cuffs and secure rope knots",
      "scene": "a river ferry landing with tied wooden boats and a toll desk",
      "birth": "a boatman's child, faded blue cotton tunic, bare feet, short bamboo rain hat, holding a coiled light rope"
    }
  },
  {
    "id": "branch_genealogy",
    "n": "세가 방계의 필사 일을 하는 집",
    "career": "scholar",
    "wealth": 1,
    "status": "양민",
    "martial": false,
    "saga": {
      "hiddenblood": 2,
      "betrothal": 2
    },
    "trait": {
      "n": "계보를 읽는 눈",
      "e": "학식 판정 +5",
      "fx": {
        "check": {
          "학식": 5
        }
      }
    },
    "scene": {
      "n": "방계의 족보",
      "src": "유람",
      "who": "본가의 족보 담당자",
      "inspect": {
        "c": "학식",
        "dc": 60
      },
      "variants": [
        {
          "clue": "같은 사람을 두 항렬에 올린 필사 오류다. 묘비와 옛본이 일치한다.",
          "ch": [
            {
              "t": "본가의 지시대로 정정한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "bond+10",
                "grow:학식"
              ],
              "bad": []
            },
            {
              "t": "증거를 모아 공개한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "bond-5"
              ],
              "bad": []
            },
            {
              "t": "장로에게 중재를 청한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "bond+5"
              ],
              "bad": []
            }
          ]
        },
        {
          "clue": "상속받을 토지가 생기자 기록을 고쳤다. 옛본에는 분명한 서명이 있다.",
          "ch": [
            {
              "t": "본가의 지시대로 정정한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "wealth-8",
                "bond-5"
              ],
              "bad": []
            },
            {
              "t": "증거를 모아 공개한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "fame+30",
                "bond-5"
              ],
              "bad": []
            },
            {
              "t": "장로에게 중재를 청한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "wealth+3",
                "grow:풍모"
              ],
              "bad": []
            }
          ]
        }
      ],
      "s": "본가 사람이 네 집 조상의 이름을 족보에서 지우라 한다."
    },
    "visual": {
      "origin": "junior clan copyist, modest repaired robe, ink-stained fingers, tied genealogy scrolls, plain wooden writing case",
      "trait": "ink-stained fingers and a carefully wrapped family register",
      "scene": "a modest clan ancestral hall with genealogy scrolls on a low table",
      "birth": "a child from a lesser clan household, repaired modest robe, slightly ink-stained fingers, carrying a closed writing case"
    }
  },
  {
    "id": "county_ledger",
    "n": "관아 서리의 집",
    "career": "scholar",
    "wealth": 1,
    "status": "양민",
    "martial": false,
    "saga": {
      "hometown": 2
    },
    "trait": {
      "n": "장부의 빈칸",
      "e": "학식 판정 +5",
      "fx": {
        "check": {
          "학식": 5
        }
      }
    },
    "scene": {
      "n": "관아의 두 장부",
      "src": "유람",
      "who": "창고를 맡은 서리",
      "inspect": {
        "c": "학식",
        "dc": 55
      },
      "variants": [
        {
          "clue": "급한 구휼로 먼저 보냈고 결재만 늦었다. 수령 마을의 영수장이 남았다.",
          "ch": [
            {
              "t": "장부 정리를 돕는다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "fame+20",
                "grow:학식"
              ],
              "bad": []
            },
            {
              "t": "창고 책임자를 고발한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "bond-10"
              ],
              "bad": []
            },
            {
              "t": "상급 관청에 증거와 함께 재조사를 청한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "grow:학식"
              ],
              "bad": []
            }
          ]
        },
        {
          "clue": "수령 마을은 존재하지 않고 창고지기의 친척 명의 수레가 나갔다.",
          "ch": [
            {
              "t": "장부 정리를 돕는다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "infamy+30",
                "align-5"
              ],
              "bad": []
            },
            {
              "t": "창고 책임자를 고발한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "fame+30",
                "bond-5"
              ],
              "bad": []
            },
            {
              "t": "상급 관청에 증거와 함께 재조사를 청한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "fame+20",
                "grow:지략"
              ],
              "bad": []
            }
          ]
        }
      ],
      "s": "창고 쌀이 비었는데 납부 장부에는 쌀이 가득하다고 적혔다."
    },
    "visual": {
      "origin": "low-ranking county clerk, plain dark cloth cap, ink-stained sleeve, bamboo tally slips and bound account ledger, no imperial emblem",
      "trait": "ink-stained sleeve and a small tally pouch",
      "scene": "a county grain warehouse with empty bins and two closed account books",
      "birth": "a county clerk's child, plain brown padded jacket, uneven hair tied back, holding a bundle of blank paper and a wooden tally"
    }
  },
  {
    "id": "apothecary_poison",
    "n": "동네 약방의 집",
    "career": "doctor",
    "wealth": 1,
    "status": "양민",
    "martial": false,
    "saga": {
      "doctor": 4
    },
    "trait": {
      "n": "약재를 가리는 손",
      "e": "학식 판정 +5",
      "fx": {
        "check": {
          "학식": 5
        }
      }
    },
    "scene": {
      "n": "약방의 독약",
      "src": "생업",
      "who": "처방을 맡긴 손님",
      "inspect": {
        "c": "학식",
        "dc": 60
      },
      "variants": [
        {
          "clue": "단독으로는 독하지만 처방에는 중화 약재와 용량이 정확히 적혔다.",
          "ch": [
            {
              "t": "기록된 용량대로 약을 내준다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "wealth+3",
                "fame+20"
              ],
              "bad": []
            },
            {
              "t": "판매를 거절하고 기록을 남긴다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "bond-5"
              ],
              "bad": []
            },
            {
              "t": "다른 의원에게 처방 확인을 부탁한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "grow:학식",
                "bond+5"
              ],
              "bad": []
            }
          ]
        },
        {
          "clue": "환자의 이름이 바뀌고 중화 약재는 빼 달라고 한다.",
          "ch": [
            {
              "t": "기록된 용량대로 약을 내준다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "wealth+5",
                "infamy+40",
                "align-10"
              ],
              "bad": []
            },
            {
              "t": "판매를 거절하고 기록을 남긴다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "fame+20",
                "align+5"
              ],
              "bad": []
            },
            {
              "t": "다른 의원에게 처방 확인을 부탁한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "grow:학식",
                "fame+10"
              ],
              "bad": []
            }
          ]
        }
      ],
      "s": "낯선 손님이 독성이 센 약재를 달라며 많은 돈을 내민다."
    },
    "visual": {
      "origin": "neighbourhood apothecary apprentice, practical cotton clothes, clean gloves, herb packets and a small balance scale, no glowing poison aura",
      "trait": "carefully separated paper herb packets",
      "scene": "a neighbourhood apothecary counter with herb packets and a waiting customer",
      "birth": "a child raised beside a herb shop, clean cotton sleeves, curious face, holding a closed paper herb packet and an empty tiny basket"
    }
  },
  {
    "id": "forge_flaw",
    "n": "병기를 수리하는 대장간의 집",
    "career": "smith",
    "wealth": 0,
    "status": "양민",
    "martial": false,
    "saga": {
      "rival": 2
    },
    "trait": {
      "n": "쇠의 결",
      "e": "정교 판정 +5",
      "fx": {
        "check": {
          "정교": 5
        }
      }
    },
    "scene": {
      "n": "대장간의 같은 균열",
      "src": "생업",
      "who": "칼을 돌려보낸 제자",
      "inspect": {
        "c": "정교",
        "dc": 55
      },
      "variants": [
        {
          "clue": "같은 날 담근 강재 안쪽에 불순물이 있다.",
          "ch": [
            {
              "t": "납품한 칼을 회수한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "wealth-5",
                "fame+30"
              ],
              "bad": []
            },
            {
              "t": "사용자의 과실이라고 돌려보낸다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "fame-30"
              ],
              "bad": []
            },
            {
              "t": "파단면과 기록을 공개해 중재를 청한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "grow:정교",
                "fame+10"
              ],
              "bad": []
            }
          ]
        },
        {
          "clue": "날에 낸 흠집은 담금질 뒤 생겼고 포장 매듭도 바뀌었다.",
          "ch": [
            {
              "t": "납품한 칼을 회수한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "wealth-5"
              ],
              "bad": []
            },
            {
              "t": "사용자의 과실이라고 돌려보낸다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "fame-20"
              ],
              "bad": []
            },
            {
              "t": "파단면과 기록을 공개해 중재를 청한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "fame+30",
                "real+10"
              ],
              "bad": []
            }
          ]
        }
      ],
      "s": "한 문파에 납품한 칼 세 자루가 같은 곳에서 부러졌다."
    },
    "visual": {
      "origin": "weapon repair smith, soot-stained leather apron, sturdy ordinary build, small tongs, broken plain sword wrapped in cloth",
      "trait": "soot stains and a leather work apron",
      "scene": "a smithy workbench with three broken plain swords, tongs and charcoal",
      "birth": "a smith's child, small soot mark on cheek, mended grey cotton jacket, holding a wooden toy hammer, no weapon"
    }
  },
  {
    "id": "inn_message",
    "n": "길목 객잔의 집",
    "career": "merchant",
    "wealth": 1,
    "status": "양민",
    "martial": false,
    "saga": {
      "brotherhood": 2
    },
    "trait": {
      "n": "행색을 기억함",
      "e": "지략 판정 +5",
      "fx": {
        "check": {
          "지략": 5
        }
      }
    },
    "scene": {
      "n": "객잔의 전갈",
      "src": "유람",
      "who": "전갈을 맡긴 손님",
      "inspect": {
        "c": "지략",
        "dc": 55
      },
      "variants": [
        {
          "clue": "미리 맡긴 표식이 일치하고 가족이 쓰는 호칭이 맞는다.",
          "ch": [
            {
              "t": "봉투를 전달한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "wealth+2",
                "bond+10"
              ],
              "bad": []
            },
            {
              "t": "손님에게 먼저 경고한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "bond-5"
              ],
              "bad": []
            },
            {
              "t": "직접 찾아가게 하고 봉투를 맡아 둔다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "grow:지략"
              ],
              "bad": []
            }
          ]
        },
        {
          "clue": "봉투에는 서신이 없고 종이에 추적용 분말이 묻었다.",
          "ch": [
            {
              "t": "봉투를 전달한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "hurt:경상",
                "infamy+20"
              ],
              "bad": []
            },
            {
              "t": "손님에게 먼저 경고한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "fame+20",
                "bond+10"
              ],
              "bad": []
            },
            {
              "t": "직접 찾아가게 하고 봉투를 맡아 둔다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "grow:지략"
              ],
              "bad": []
            }
          ]
        }
      ],
      "s": "어제 묵은 손님에게 전갈을 전해 달라며 봉투와 사례가 놓였다."
    },
    "visual": {
      "origin": "roadside inn attendant, short patched jacket, white shoulder towel, copper room keys and a sealed envelope, wary ordinary face",
      "trait": "room keys and a worn guest ledger",
      "scene": "a roadside inn counter with an unopened envelope and a waiting traveller",
      "birth": "an innkeeper's child, practical short tunic, cloth shoes, white towel over one shoulder, carrying an empty wooden tray"
    }
  },
  {
    "id": "library_copy",
    "n": "사문 서고의 필사 일을 하는 집",
    "career": "scholar",
    "wealth": 0,
    "status": "양민",
    "martial": true,
    "saga": {
      "legacy": 3
    },
    "trait": {
      "n": "대조하는 버릇",
      "e": "이해 판정 +5",
      "fx": {
        "check": {
          "이해": 5
        }
      }
    },
    "scene": {
      "n": "서고의 한 줄",
      "src": "유람",
      "who": "서고를 지키는 제자",
      "inspect": {
        "c": "이해",
        "dc": 60
      },
      "variants": [
        {
          "clue": "앞 장을 잃어 단계 조건을 놓쳤다. 문장은 오기가 아니다.",
          "ch": [
            {
              "t": "현재 필사본대로 운기한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "hurt:경상"
              ],
              "bad": []
            },
            {
              "t": "문제를 알리고 해당 책을 격리한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "grow:학식"
              ],
              "bad": []
            },
            {
              "t": "앞뒤 판본을 복원해 스승에게 확인받는다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "art:견식",
                "grow:이해"
              ],
              "bad": []
            }
          ]
        },
        {
          "clue": "마른 먹 위에 새 먹을 덧칠해 호흡의 순서를 뒤집었다.",
          "ch": [
            {
              "t": "현재 필사본대로 운기한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "hurt:중상"
              ],
              "bad": []
            },
            {
              "t": "문제를 알리고 해당 책을 격리한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "fame+20",
                "grow:학식"
              ],
              "bad": []
            },
            {
              "t": "앞뒤 판본을 복원해 스승에게 확인받는다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "art:견식",
                "fame+20"
              ],
              "bad": []
            }
          ]
        }
      ],
      "s": "필사본 한 줄이 정본과 다르다. 그 줄대로 운기한 제자가 쓰러졌다."
    },
    "visual": {
      "origin": "sect archive copyist, plain training robe, ink-stained fingers, two worn thread-bound books, paper weights, no readable secret text",
      "trait": "paper weights and wrapped copying brushes",
      "scene": "a quiet martial sect library with a copyist desk and two closed old manuals",
      "birth": "a child raised near a sect archive, simple pale training clothes, ink spot on one finger, holding a closed thread-bound picture book"
    }
  },
  {
    "id": "sealed_gate",
    "n": "산문 아래 공급상인의 집",
    "career": "merchant",
    "wealth": 1,
    "status": "양민",
    "martial": false,
    "saga": {
      "hometown": 3
    },
    "trait": {
      "n": "기다리는 거래",
      "e": "정신력 판정 +5",
      "fx": {
        "check": {
          "정신력": 5
        }
      }
    },
    "scene": {
      "n": "봉문한 산문의 쌀",
      "src": "유람",
      "who": "쌀을 주문한 산문 제자",
      "inspect": {
        "c": "지략",
        "dc": 60
      },
      "variants": [
        {
          "clue": "환자를 돌보느라 식량이 늘었다. 바깥 접촉을 줄일 인계 절차가 있다.",
          "ch": [
            {
              "t": "평소처럼 산문 안까지 납품한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "hurt:경상",
                "wealth+5"
              ],
              "bad": []
            },
            {
              "t": "산문 밖에서 인계하고 확인을 기다린다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "wealth+5",
                "fame+20"
              ],
              "bad": []
            },
            {
              "t": "주문서를 장로의 지인에게 전한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "time-1"
              ],
              "bad": []
            }
          ]
        },
        {
          "clue": "인계 장소가 바뀌고 장로의 오래된 인장을 쓰는 낯선 자들이 나타났다.",
          "ch": [
            {
              "t": "평소처럼 산문 안까지 납품한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "wealth-5",
                "infamy+20"
              ],
              "bad": []
            },
            {
              "t": "산문 밖에서 인계하고 확인을 기다린다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "grow:지략"
              ],
              "bad": []
            },
            {
              "t": "주문서를 장로의 지인에게 전한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "fame+30",
                "rel:아는 사람"
              ],
              "bad": []
            }
          ]
        }
      ],
      "s": "봉문 중인 문파로 평소보다 세 배 많은 식량을 들여 달라는 주문이 왔다."
    },
    "visual": {
      "origin": "mountain provisioning merchant, weathered padded cotton coat, small rice sack and bamboo carrying pole",
      "trait": "patched carrying straps and plain cotton clothing",
      "scene": "a closed mountain sect gate with rice sacks waiting outside",
      "birth": "a mountain supplier's child, padded hemp jacket and patched trousers, holding a small bamboo basket with rice wrapped in cloth"
    }
  },
  {
    "id": "border_interpreter",
    "n": "변경 역관의 집",
    "career": "scholar",
    "wealth": 1,
    "status": "양민",
    "martial": false,
    "saga": {
      "merchant": 2
    },
    "trait": {
      "n": "말 사이의 뜻",
      "e": "풍모 판정 +5",
      "fx": {
        "check": {
          "풍모": 5
        }
      }
    },
    "scene": {
      "n": "변경 역관의 한마디",
      "src": "유람",
      "who": "맹약서를 가져온 사자",
      "inspect": {
        "c": "학식",
        "dc": 55
      },
      "variants": [
        {
          "clue": "서로 다른 달력을 써 같은 날을 다르게 적었다.",
          "ch": [
            {
              "t": "현재 번역을 승인한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "fame+20",
                "wealth+3"
              ],
              "bad": []
            },
            {
              "t": "문구 차이를 공개하고 재협상한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "bond+10",
                "grow:학식"
              ],
              "bad": []
            },
            {
              "t": "배신이라 단정하고 맹약을 파기한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "bond-10"
              ],
              "bad": []
            }
          ]
        },
        {
          "clue": "한쪽 사본에서만 보증인 조항이 빠졌고 사자의 수정 흔적이 있다.",
          "ch": [
            {
              "t": "현재 번역을 승인한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "infamy+20"
              ],
              "bad": []
            },
            {
              "t": "문구 차이를 공개하고 재협상한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "fame+30",
                "grow:학식"
              ],
              "bad": []
            },
            {
              "t": "배신이라 단정하고 맹약을 파기한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "bond-10"
              ],
              "bad": []
            }
          ]
        }
      ],
      "s": "양쪽 문파가 같은 맹약서를 보며 서로 다른 날짜에 길을 열라 한다."
    },
    "visual": {
      "origin": "border interpreter, practical layered travel robe, dust-worn boots, two folded documents with indistinct marks, no ethnic caricature",
      "trait": "two document pouches with different knot patterns",
      "scene": "a border meeting tent with two parties and folded treaty copies",
      "birth": "a child from a border interpreter household, dust-worn layered cotton clothes, small cloth document pouch, attentive expression without ethnic caricature"
    }
  },
  {
    "id": "expelled_house",
    "n": "파문당한 제자가 꾸린 집",
    "career": "craft",
    "wealth": 0,
    "status": "양민",
    "martial": true,
    "saga": {
      "masterFoe": 4
    },
    "trait": {
      "n": "말을 삼키는 버릇",
      "e": "정신력 판정 +5",
      "fx": {
        "check": {
          "정신력": 5
        }
      }
    },
    "scene": {
      "n": "파문 제자의 옛집",
      "src": "유람",
      "who": "옛 사문의 제자",
      "inspect": {
        "c": "학식",
        "dc": 60
      },
      "variants": [
        {
          "clue": "스승이 생전에 기초 초식 전수를 허락한 편지가 남았다.",
          "ch": [
            {
              "t": "필사본을 돌려주고 사과한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "art:견식",
                "bond-5"
              ],
              "bad": []
            },
            {
              "t": "문서와 증언으로 중재를 청한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "bond+15",
                "fame+20"
              ],
              "bad": []
            },
            {
              "t": "집안의 이름을 걸고 결투를 청한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "bond-10"
              ],
              "bad": []
            }
          ]
        },
        {
          "clue": "전수 금지 서약 뒤 몰래 가져온 필사본이 맞다.",
          "ch": [
            {
              "t": "필사본을 돌려주고 사과한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "bond+10",
                "align+3"
              ],
              "bad": []
            },
            {
              "t": "문서와 증언으로 중재를 청한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "grow:학식"
              ],
              "bad": []
            },
            {
              "t": "집안의 이름을 걸고 결투를 청한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "hurt:중상",
                "bond-10"
              ],
              "bad": []
            }
          ]
        }
      ],
      "s": "옛 사문에서 부모가 훔친 초식을 돌려달라 한다."
    },
    "visual": {
      "origin": "child of a former sect disciple, unmarked practical robe, carefully wrapped old practice sword, mended cloth book pouch, no visible sect insignia",
      "trait": "old uniform stitching removed from an unmarked robe",
      "scene": "a modest family courtyard where an old sect disciple waits beside a wrapped book",
      "birth": "a former disciple's child, plain robe with no insignia, repaired book pouch, holding a short wooden practice stick in a relaxed pose"
    }
  },
  {
    "id": "market_credit",
    "n": "장시 외상 장부를 맡은 집",
    "career": "merchant",
    "wealth": 1,
    "status": "양민",
    "martial": false,
    "saga": {
      "merchant": 4
    },
    "trait": {
      "n": "약속의 값",
      "e": "지략 판정 +5",
      "fx": {
        "check": {
          "지략": 5
        }
      }
    },
    "scene": {
      "n": "장시의 신용",
      "src": "생업",
      "who": "외상을 청한 상인",
      "inspect": {
        "c": "지략",
        "dc": 55
      },
      "variants": [
        {
          "clue": "물건은 도착했으나 수해로 결제만 늦었다. 보증인도 동의한다.",
          "ch": [
            {
              "t": "정한 한도 안에서 외상을 허락한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "wealth+8",
                "bond+10"
              ],
              "bad": []
            },
            {
              "t": "증거를 들어 거래를 거절한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "bond-10"
              ],
              "bad": []
            },
            {
              "t": "일부만 선금으로 받고 나머지는 물건 확인 뒤 거래한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "wealth+3"
              ],
              "bad": []
            }
          ]
        },
        {
          "clue": "보증인은 서명한 적이 없고 창고도 비었다.",
          "ch": [
            {
              "t": "정한 한도 안에서 외상을 허락한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "wealth-12"
              ],
              "bad": []
            },
            {
              "t": "증거를 들어 거래를 거절한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "fame+20",
                "grow:지략"
              ],
              "bad": []
            },
            {
              "t": "일부만 선금으로 받고 나머지는 물건 확인 뒤 거래한다",
              "c": "없음",
              "dc": 0,
              "ok": [
                "grow:지략"
              ],
              "bad": []
            }
          ]
        }
      ],
      "s": "오래 거래한 상인이 큰 외상을 청한다. 맡긴 보증인의 서명은 익숙하다."
    },
    "visual": {
      "origin": "market bookkeeper, plain cotton vest, abacus, thumb-worn ledger, string of copper coins",
      "trait": "an abacus and a thumb-worn credit ledger",
      "scene": "a crowded market stall with a merchant and a closed credit ledger",
      "birth": "a market bookkeeper's child, plain cotton vest, hair tied with a scrap of cloth, holding a tiny wooden abacus"
    }
  }
];
G.GENREBOOK = [];
for (const b of G.GENRE_LINKS) {
  const id = 'genre_' + b.id;
  const tr = { id, n: b.trait.n, e: b.trait.e, fx: b.trait.fx, tier: '범품', c: '태생' };
  if (!G.TRAITS_EVENT.some(t => t.id === id)) G.TRAITS_EVENT.push(tr);
  const origin = { id, n: b.n, w: 3, wealth: b.wealth, align: 0, status: b.status, career: b.career, martial: !!b.martial, tag: [id], saga: b.saga, birthFx: { traits: [tr.n] } };
  if (!G.ORIGINS.some(o => o.id === id)) { G.ORIGINS.push(origin); G.ORIGINS_STORY.push(origin); }
  G.GENREBOOK.push({ id, n: b.scene.n, src: b.scene.src, w: 6, max: 1, grade: '드묾', need: { tag: id, age: [12, 100] }, who: { r: b.scene.who, k: 'new' }, s: b.scene.s || b.scene.variants[0].s, ch: b.scene.variants[0].ch, variants: b.scene.variants, inspect: b.scene.inspect });
}
})(typeof window !== 'undefined' ? window : globalThis);
