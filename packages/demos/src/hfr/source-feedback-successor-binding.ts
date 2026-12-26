import type {DatL3FeedbackBinding, DatL3Placement} from './dat-l03-feedback-source-binding';
/** Exact GEO3 and ALG3 successor profiles. Original DAT bindings stay unchanged. */
export const NMS_L07_P025_SOURCE_FEEDBACK: DatL3FeedbackBinding = {
  animationId: "shared-nms002-l07-p025",
  sourceSha256: "52657ae4d77458bd02784b7a9db2d135c08c419ab4ceb96a5881d1605b76c9a3", sourceBytes: 1199426,
  dataSha256: "96ef52979bde78d15da9e8a5f472c646a95d6f74349aeffff2f555f9e0a3773a",
  main: {"name":"animation","characterId":283,"depth":3,"matrix":[1,0,0,1,8248,5666],"frameCount":1182,"questionFrame":594},
  helpMode: 'source-absent', nmh: null, helpPopup: null,
  counterTiming: 'source-release-preincrement-threshold2',
  answers: [
    {"name":"AnsBtn3","characterId":266,"depth":181,"matrix":[1.17697,0,0,1.28247,-5815,-1045],"script":"button266_release"},
    {"name":"AnsBtn4","characterId":266,"depth":183,"matrix":[1.11804,0,0,1.29385,-5778,-123],"script":"button266_release"},
    {"name":"AnsBtn2","characterId":267,"depth":185,"matrix":[1.13925,0,0,1.2168,-5761,-1946],"script":"button267_release"},
    {"name":"AnsBtn1","characterId":266,"depth":187,"matrix":[1.16167,0,0,1.15489,-5789,-2885],"script":"button266_release"},
  ],
  feedback: [
    {"name":"Mc_Wrong_Feed1","characterId":210,"depth":154,"matrix":[1,0,0,1,-261,34],"kind":"wrong","frameCount":28,"holdFrame":21},
    {"name":"Mc_Wrong_Feed2","characterId":194,"depth":148,"matrix":[1,0,0,1,-261,-252],"kind":"wrong","frameCount":29,"holdFrame":20},
    {"name":"Mc_Wrong_Feed3","characterId":242,"depth":165,"matrix":[1,0,0,1,-249,-444],"kind":"wrong","frameCount":28,"holdFrame":22},
    {"name":"Mc_Right_Feed1","characterId":133,"depth":130,"matrix":[1,0,0,1,-261,314],"kind":"right","frameCount":27},
    {"name":"Mc_Right_Feed2","characterId":68,"depth":107,"matrix":[1,0,0,1,-271,114],"kind":"right","frameCount":31},
    {"name":"Mc_Right_Feed3","characterId":169,"depth":144,"matrix":[1,0,0,1,-590,-366],"kind":"right","frameCount":28},
    {"name":"Mc_Right_Feed4","characterId":141,"depth":139,"matrix":[1,0,0,1,-269,-526],"kind":"right","frameCount":27},
  ],
};

export const DAT_L04_P036_SOURCE_FEEDBACK: DatL3FeedbackBinding = {
  animationId: "shared-dat001-l04-p036",
  sourceSha256: "c70a0fd6cae35e0b341630651c00e518a4ad3e4905e0e28506ba66b862af3b82",
  sourceBytes: 495472,
  dataSha256: "77f797e76c84a713f103e85a48d1ee3e081355b3f6bc0518aed20c6f5537a5cf",
  main: {"name":"animation","characterId":325,"depth":4,"matrix":[1,0,0,1,8247,5658],"frameCount":702,"questionFrame":697},
  answers: [
    {"name":"AnsBtn1","characterId":153,"depth":225,"matrix":[1.89687,0,0,1,4805,1724],"script":"button153_release"},
    {"name":"AnsBtn2","characterId":154,"depth":227,"matrix":[1.88116,0,0,1,4687,3329],"script":"button154_release"},
    {"name":"AnsBtn3","characterId":155,"depth":229,"matrix":[1.92734,0.00269,0,1,4780,2519],"script":"button155_release"},
    {"name":"AnsBtn4","characterId":156,"depth":231,"matrix":[1.88258,0,0,0.72603,4739,804],"script":"button156_release"},
  ],
  nmh: {"name":"NMHBtn","characterId":13,"depth":233,"matrix":[1,0,0,1,5566,49]},
  helpPopup: {"name":"Mc_Popup","characterId":167,"depth":239,"matrix":[1,0,0,1,8591,-421]},
  feedback: [
    {"name":"Mc_Wrong_Feed1","characterId":179,"depth":259,"matrix":[1,0,0,1,-224,-302],"kind":"wrong","frameCount":29},
    {"name":"Mc_Wrong_Feed2","characterId":191,"depth":265,"matrix":[1,0,0,1,-224,-116],"kind":"wrong","frameCount":28},
    {"name":"Mc_Wrong_Feed3","characterId":219,"depth":275,"matrix":[1,0,0,1,-218,-606],"kind":"wrong","frameCount":28},
    {"name":"Mc_Right_Feed1","characterId":294,"depth":305,"matrix":[1,0,0,1,-325,-1347],"kind":"right","frameCount":25},
    {"name":"Mc_Right_Feed2","characterId":308,"depth":317,"matrix":[1,0,0,1,-230,-620],"kind":"right","frameCount":32},
    {"name":"Mc_Right_Feed3","characterId":236,"depth":284,"matrix":[1,0,0,1,-463,-413],"kind":"right","frameCount":28},
    {"name":"Mc_Right_Feed4","characterId":262,"depth":294,"matrix":[1,0,0,1,175,-827],"kind":"right","frameCount":31},
  ],
};

export const DAT_L04_P024_SOURCE_FEEDBACK: DatL3FeedbackBinding = {
  "animationId": "shared-dat001-l04-p024",
  "sourceSha256": "e9a3314a8d2d1c393c0eecb04ee000a57ff1c1ad148888818354dc2422dd0008",
  "sourceBytes": 558140,
  "dataSha256": "9ab36b7308d52dfdb75509012b089c2523c353496f1c4092121c9f78a4b92ad9",
  "main": {
    "name": "animation",
    "characterId": 248,
    "depth": 2,
    "matrix": [
      1,
      0,
      0,
      1,
      8247,
      5666
    ],
    "questionFrame": 66,
    "frameCount": 174
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 92,
      "depth": 150,
      "matrix": [
        8.41911,
        0,
        0,
        2.07103,
        1318,
        -2800
      ],
      "script": "button92_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 93,
      "depth": 152,
      "matrix": [
        7.39766,
        0,
        0,
        2.07057,
        1318,
        -1248
      ],
      "script": "button93_release"
    },
    {
      "name": "AnsBtn3",
      "characterId": 94,
      "depth": 154,
      "matrix": [
        8.0061,
        0,
        0,
        2.07057,
        1303,
        380
      ],
      "script": "button94_release"
    },
    {
      "name": "AnsBtn4",
      "characterId": 95,
      "depth": 156,
      "matrix": [
        7.99202,
        0,
        0,
        2.06572,
        1463,
        2253
      ],
      "script": "button95_release"
    }
  ],
  "nmh": {
    "name": "NMHBtn",
    "characterId": 18,
    "depth": 158,
    "matrix": [
      1,
      0,
      0,
      1,
      4384,
      -3100
    ]
  },
  "helpPopup": {
    "name": "Mc_PopUp",
    "characterId": 119,
    "depth": 164,
    "matrix": [
      1,
      0,
      0,
      1,
      11259,
      -3291
    ]
  },
  "feedback": [
    {
      "name": "Mc_Wrong_Feed1",
      "characterId": 137,
      "depth": 188,
      "matrix": [
        1,
        0,
        0,
        1,
        -261,
        -1544
      ],
      "kind": "wrong",
      "frameCount": 31,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed2",
      "characterId": 151,
      "depth": 200,
      "matrix": [
        1.0441,
        0,
        0,
        1.0441,
        -266,
        -728
      ],
      "kind": "wrong",
      "frameCount": 29,
      "holdFrame": 23
    },
    {
      "name": "Mc_Wrong_Feed3",
      "characterId": 164,
      "depth": 213,
      "matrix": [
        1,
        0,
        0,
        1,
        -261,
        -476
      ],
      "kind": "wrong",
      "frameCount": 28,
      "holdFrame": 20
    },
    {
      "name": "Mc_Right_Feed1",
      "characterId": 192,
      "depth": 223,
      "matrix": [
        1,
        0,
        0,
        1,
        -590,
        -366
      ],
      "kind": "right",
      "frameCount": 28
    },
    {
      "name": "Mc_Right_Feed2",
      "characterId": 245,
      "depth": 246,
      "matrix": [
        1,
        0,
        0,
        1,
        -270,
        -368
      ],
      "kind": "right",
      "frameCount": 25
    },
    {
      "name": "Mc_Right_Feed3",
      "characterId": 233,
      "depth": 236,
      "matrix": [
        1,
        0,
        0,
        1,
        -271,
        -906
      ],
      "kind": "right",
      "frameCount": 28
    },
    {
      "name": "Mc_Right_Feed4",
      "characterId": 217,
      "depth": 227,
      "matrix": [
        1,
        0,
        0,
        1,
        -280,
        -2666
      ],
      "kind": "right",
      "frameCount": 27
    }
  ]
};

export const ALG_L09_P020_SOURCE_FEEDBACK: DatL3FeedbackBinding = {
  "animationId": "shared-alg001-l09-p020",
  "sourceSha256": "a5c7d7930edb3905124a7b7d7cf08596edc48066f618f932693b7e37c8e199e9",
  "sourceBytes": 716174,
  "dataSha256": "7e308d79443e0eb5079411efeff8e86e9b280e999bf4b2969ba929d2ff785738",
  "main": {
    "name": "animation",
    "characterId": 193,
    "depth": 3,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 1271,
    "questionFrame": 607
  },
  "helpMode": "source-absent",
  "nmh": null,
  "helpPopup": null,
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 170,
      "depth": 226,
      "matrix": [
        0.84196,
        0,
        0,
        1.15489,
        -6047,
        -2885
      ],
      "script": "button170_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 170,
      "depth": 222,
      "matrix": [
        0.85628,
        0,
        0,
        1.29385,
        -6036,
        -1959
      ],
      "script": "button170_release"
    },
    {
      "name": "AnsBtn3",
      "characterId": 170,
      "depth": 220,
      "matrix": [
        0.90013,
        0,
        0,
        1.28247,
        -6038,
        -1045
      ],
      "script": "button170_release"
    },
    {
      "name": "AnsBtn4",
      "characterId": 171,
      "depth": 224,
      "matrix": [
        0.87752,
        0,
        0,
        1.2168,
        -6056,
        -119
      ],
      "script": "button171_release"
    }
  ],
  "feedback": [
    {
      "name": "Mc_Wrong_Feed1",
      "characterId": 168,
      "depth": 214,
      "matrix": [
        1,
        0,
        0,
        1,
        -1551,
        -439
      ],
      "kind": "wrong",
      "frameCount": 28,
      "holdFrame": 23
    },
    {
      "name": "Mc_Wrong_Feed2",
      "characterId": 148,
      "depth": 204,
      "matrix": [
        1,
        0,
        0,
        1,
        1117,
        440
      ],
      "kind": "wrong",
      "frameCount": 28,
      "holdFrame": 20
    },
    {
      "name": "Mc_Wrong_Feed3",
      "characterId": 134,
      "depth": 191,
      "matrix": [
        1.0441,
        0,
        0,
        1.0441,
        1572,
        188
      ],
      "kind": "wrong",
      "frameCount": 29,
      "holdFrame": 23
    },
    {
      "name": "Mc_Right_Feed1",
      "characterId": 66,
      "depth": 126,
      "matrix": [
        1,
        0,
        0,
        1,
        23,
        349
      ],
      "kind": "right",
      "frameCount": 31
    },
    {
      "name": "Mc_Right_Feed2",
      "characterId": 95,
      "depth": 142,
      "matrix": [
        1,
        0,
        0,
        1,
        123,
        -671
      ],
      "kind": "right",
      "frameCount": 28
    },
    {
      "name": "Mc_Right_Feed3",
      "characterId": 109,
      "depth": 152,
      "matrix": [
        1,
        0,
        0,
        1,
        133,
        -242
      ],
      "kind": "right",
      "frameCount": 32
    },
    {
      "name": "Mc_Right_Feed4",
      "characterId": 78,
      "depth": 137,
      "matrix": [
        1,
        0,
        0,
        1,
        -175,
        -291
      ],
      "kind": "right",
      "frameCount": 27
    }
  ]
};

export const NMS_L10_P045_SOURCE_FEEDBACK: DatL3FeedbackBinding = {
  "animationId": "shared-nms002-l10-p045",
  "sourceSha256": "2383a81179c752e2d919e1c3a74d213f211d3891acbbaefb153829c7ff2af380",
  "sourceBytes": 661846,
  "dataSha256": "feb58416af154b9ad521d6183b378bc1586dcef7692df67a8216a1683cc3cedd",
  "main": {
    "name": "animation",
    "characterId": 348,
    "depth": 1,
    "matrix": [
      1,
      0,
      0,
      1,
      8247,
      5658
    ],
    "frameCount": 880,
    "questionFrame": 861
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 158,
      "depth": 258,
      "matrix": [
        0.74835,
        0,
        0,
        0.93182,
        3682,
        1327
      ],
      "script": "button158_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 159,
      "depth": 256,
      "matrix": [
        0.76614,
        0.00269,
        0,
        1,
        3687,
        2144
      ],
      "script": "button159_release"
    },
    {
      "name": "AnsBtn3",
      "characterId": 158,
      "depth": 254,
      "matrix": [
        0.74779,
        0,
        0,
        1,
        3681,
        2937
      ],
      "script": "button158_release"
    },
    {
      "name": "AnsBtn4",
      "characterId": 158,
      "depth": 252,
      "matrix": [
        0.75403,
        0,
        0,
        1,
        3672,
        3733
      ],
      "script": "button158_release"
    }
  ],
  "nmh": {
    "name": "NMHBtn",
    "characterId": 13,
    "depth": 260,
    "matrix": [
      1,
      0,
      0,
      1,
      5065,
      -3608
    ]
  },
  "helpPopup": {
    "name": "Mc_Popup",
    "characterId": 194,
    "depth": 266,
    "matrix": [
      1,
      0,
      0,
      1,
      7890,
      -1360
    ]
  },
  "feedback": [
    {
      "name": "Mc_Wrong_Feed1",
      "characterId": 208,
      "depth": 320,
      "matrix": [
        1,
        0,
        0,
        1,
        -216,
        -1477
      ],
      "kind": "wrong",
      "frameCount": 31
    },
    {
      "name": "Mc_Wrong_Feed2",
      "characterId": 219,
      "depth": 331,
      "matrix": [
        1.0441,
        0,
        0,
        1.0441,
        -221,
        -661
      ],
      "kind": "wrong",
      "frameCount": 29
    },
    {
      "name": "Mc_Wrong_Feed3",
      "characterId": 230,
      "depth": 343,
      "matrix": [
        1,
        0,
        0,
        1,
        -216,
        -409
      ],
      "kind": "wrong",
      "frameCount": 28
    },
    {
      "name": "Mc_Right_Feed1",
      "characterId": 306,
      "depth": 369,
      "matrix": [
        1,
        0,
        0,
        1,
        -216,
        -1600
      ],
      "kind": "right",
      "frameCount": 25
    },
    {
      "name": "Mc_Right_Feed2",
      "characterId": 347,
      "depth": 390,
      "matrix": [
        1,
        0,
        0,
        1,
        -224,
        -449
      ],
      "kind": "right",
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed3",
      "characterId": 274,
      "depth": 358,
      "matrix": [
        1,
        0,
        0,
        1,
        -226,
        191
      ],
      "kind": "right",
      "frameCount": 31
    },
    {
      "name": "Mc_Right_Feed4",
      "characterId": 339,
      "depth": 381,
      "matrix": [
        1,
        0,
        0,
        1,
        -216,
        391
      ],
      "kind": "right",
      "frameCount": 27
    }
  ]
};


export const ALG_L09_P016_SOURCE_RIGHT = {
  animationId: "shared-alg001-l09-p016",
  sourceSha256: "ced5bd922a1f475c2296b77a547e4db3ef015704c98dbcf5ee10feda4a34dc66",
  sourceBytes: 167475,
  dataSha256: "e10f0b8db36f5ad54cf9505a8629eaf712dcb4e3fd21d3ccf2d08f48ca3fcd57",
  main: {"name":"animation","characterId":81,"depth":3,"matrix":[1,0,0,1,8248,5666],"frameCount":420,"questionFrame":270},
  helpMode: "source-absent", nmh: null, helpPopup: null,
  answers: [],
  feedback: [
    {"name":"Mc_Right_Feed1","characterId":71,"depth":47,"matrix":[1,0,0,1,138,-520],"kind":"right","frameCount":28},
    {"name":"Mc_Right_Feed2","characterId":71,"depth":57,"matrix":[1,0,0,1,138,-520],"kind":"right","frameCount":28},
    {"name":"Mc_Right_Feed4","characterId":71,"depth":67,"matrix":[1,0,0,1,138,-520],"kind":"right","frameCount":28},
  ],
  submit: {"name":"Sub_BTN","characterId":44,"depth":19,"matrix":[1,0,0,1,3414,-924],"script":"button44_release"},
  fields: [
    {"name":"Entry_n","characterId":46,"depth":23,"matrix":[1.14648,0,0,0.8371,1096,-1331],"answer":"7"},
    {"name":"Entry_d","characterId":47,"depth":24,"matrix":[1.14648,0,0,0.8371,1096,-331],"answer":"20"},
  ],
  absentRightSlot: 3,
} as const satisfies DatL3FeedbackBinding & {
  submit: DatL3FeedbackBinding["answers"][number];
  fields: readonly (DatL3Placement & {answer: string})[];
  absentRightSlot: 3;
};

export const GEO_L06_P052_SOURCE_FEEDBACK: DatL3FeedbackBinding = {
  "animationId": "shared-geo001-l06-p052",
  "sourceSha256": "771cf5e1a3e14ee64583277d6bc6c905a2e354dfa1004d1228edb8088af4983a",
  "sourceBytes": 668918,
  "dataSha256": "db99a426213a6b7d1d8fed9391ba49f80911d8cb2896b7c99a96e8fcb9ebdcbe",
  "main": {
    "name": "animation",
    "characterId": 316,
    "depth": 4,
    "matrix": [
      1,
      0,
      0,
      1,
      8247,
      5658
    ],
    "frameCount": 996,
    "questionFrame": 979
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 295,
      "depth": 334,
      "matrix": [
        1.22185,
        0,
        0,
        1,
        4265,
        1568
      ],
      "script": "button295_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 296,
      "depth": 336,
      "matrix": [
        1.26077,
        0,
        0,
        1,
        4268,
        3385
      ],
      "script": "button296_release"
    },
    {
      "name": "AnsBtn3",
      "characterId": 296,
      "depth": 338,
      "matrix": [
        1.26727,
        0.00357,
        0,
        1,
        4256,
        2520
      ],
      "script": "button296_release"
    },
    {
      "name": "AnsBtn4",
      "characterId": 296,
      "depth": 340,
      "matrix": [
        1.20541,
        0,
        0,
        1,
        4188,
        740
      ],
      "script": "button296_release"
    }
  ],
  "nmh": {
    "name": "NMHBtn",
    "characterId": 13,
    "depth": 342,
    "matrix": [
      1,
      0,
      0,
      1,
      5606,
      -3111
    ]
  },
  "helpPopup": {
    "name": "Mc_Popup",
    "characterId": 315,
    "depth": 348,
    "matrix": [
      1,
      0,
      0,
      1,
      7508,
      -1240
    ]
  },
  "feedback": [
    {
      "name": "Mc_Wrong_Feed1",
      "characterId": 56,
      "depth": 237,
      "matrix": [
        1,
        0,
        0,
        1,
        -216,
        -1477
      ],
      "kind": "wrong",
      "frameCount": 31
    },
    {
      "name": "Mc_Wrong_Feed2",
      "characterId": 42,
      "depth": 231,
      "matrix": [
        1,
        0,
        0,
        1,
        -224,
        -988
      ],
      "kind": "wrong",
      "frameCount": 28
    },
    {
      "name": "Mc_Wrong_Feed3",
      "characterId": 67,
      "depth": 248,
      "matrix": [
        1.0441,
        0,
        0,
        1.0441,
        -221,
        -661
      ],
      "kind": "wrong",
      "frameCount": 29
    },
    {
      "name": "Mc_Right_Feed1",
      "characterId": 141,
      "depth": 316,
      "matrix": [
        1,
        0,
        0,
        1,
        -217,
        -740
      ],
      "kind": "right",
      "frameCount": 33
    },
    {
      "name": "Mc_Right_Feed2",
      "characterId": 120,
      "depth": 277,
      "matrix": [
        1,
        0,
        0,
        1,
        -216,
        -400
      ],
      "kind": "right",
      "frameCount": 32
    },
    {
      "name": "Mc_Right_Feed3",
      "characterId": 106,
      "depth": 266,
      "matrix": [
        1,
        0,
        0,
        1,
        -226,
        191
      ],
      "kind": "right",
      "frameCount": 31
    },
    {
      "name": "Mc_Right_Feed4",
      "characterId": 80,
      "depth": 260,
      "matrix": [
        1,
        0,
        0,
        1,
        -226,
        251
      ],
      "kind": "right",
      "frameCount": 28
    }
  ]
};

export const GEO_L03_P046_SOURCE_FEEDBACK: DatL3FeedbackBinding = {
  "animationId": "shared-geo001-l03-p046",
  "sourceSha256": "0acb8dd9b26c4db7ad7581e8989fda16414d19cd82222e165581269f8f78904e",
  "sourceBytes": 480700,
  "dataSha256": "fd42b90260e37bba683231cc2a5326ef8dbe2d9d50996c37d1b70e98e2117374",
  "main": {
    "name": "animation",
    "characterId": 243,
    "depth": 3,
    "matrix": [
      1,
      0,
      0,
      1,
      8247,
      5658
    ],
    "frameCount": 924,
    "questionFrame": 907
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 230,
      "depth": 196,
      "matrix": [
        1.21736,
        0,
        0,
        1,
        4635,
        717
      ],
      "script": "button230_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 230,
      "depth": 198,
      "matrix": [
        1.36641,
        0,
        0,
        1,
        4827,
        2575
      ],
      "script": "button230_release"
    },
    {
      "name": "AnsBtn3",
      "characterId": 231,
      "depth": 200,
      "matrix": [
        1.51799,
        0.00537,
        0,
        1,
        5006,
        3481
      ],
      "script": "button231_release"
    },
    {
      "name": "AnsBtn4",
      "characterId": 230,
      "depth": 202,
      "matrix": [
        1.36305,
        0,
        0,
        1,
        4854,
        1615
      ],
      "script": "button230_release"
    }
  ],
  "nmh": {
    "name": "NMHBtn",
    "characterId": 13,
    "depth": 204,
    "matrix": [
      1,
      0,
      0,
      1,
      5606,
      -3091
    ]
  },
  "helpPopup": {
    "name": "Mc_Popup",
    "characterId": 242,
    "depth": 210,
    "matrix": [
      1,
      0,
      0,
      1,
      7668,
      -1980
    ]
  },
  "feedback": [
    {
      "name": "Mc_Right_Feed1",
      "characterId": 145,
      "depth": 145,
      "matrix": [
        1,
        0,
        0,
        1,
        -325,
        -1347
      ],
      "kind": "right",
      "frameCount": 25
    },
    {
      "name": "Mc_Right_Feed2",
      "characterId": 159,
      "depth": 157,
      "matrix": [
        1,
        0,
        0,
        1,
        -230,
        -620
      ],
      "kind": "right",
      "frameCount": 32
    },
    {
      "name": "Mc_Right_Feed3",
      "characterId": 87,
      "depth": 124,
      "matrix": [
        1,
        0,
        0,
        1,
        -463,
        -413
      ],
      "kind": "right",
      "frameCount": 28
    },
    {
      "name": "Mc_Right_Feed4",
      "characterId": 113,
      "depth": 134,
      "matrix": [
        1,
        0,
        0,
        1,
        175,
        -827
      ],
      "kind": "right",
      "frameCount": 31
    },
    {
      "name": "Mc_Wrong_Feed1",
      "characterId": 30,
      "depth": 99,
      "matrix": [
        1,
        0,
        0,
        1,
        -224,
        -302
      ],
      "kind": "wrong",
      "frameCount": 29
    },
    {
      "name": "Mc_Wrong_Feed2",
      "characterId": 42,
      "depth": 105,
      "matrix": [
        1,
        0,
        0,
        1,
        -224,
        -116
      ],
      "kind": "wrong",
      "frameCount": 28
    },
    {
      "name": "Mc_Wrong_Feed3",
      "characterId": 70,
      "depth": 115,
      "matrix": [
        1,
        0,
        0,
        1,
        -218,
        -606
      ],
      "kind": "wrong",
      "frameCount": 28
    }
  ]
};

// L6TI02 owns the same five-drop return contract as DAT L5 P040.
export const DAT_L06_P026_SOURCE_FEEDBACK: DatL3FeedbackBinding = {
  animationId: "shared-dat001-l06-p026",
  sourceSha256: "40619c86491eea999332d7af39e22e5cb07e3011f13ad916e474f7578fdb540e",
  sourceBytes: 831724,
  dataSha256: "b5fd784e166323ccb4050d449f0d776e55933bab78f2afe7e711f57ffe8a2a8b",
  main: {"name":"animation","characterId":284,"depth":3,"matrix":[1,0,0,1,8248,5666],"frameCount":256,"questionFrame":238},
  answers: [],
  helpMode: 'source-absent',
  nmh: null,
  helpPopup: null,
  feedback: [
    {"name":"Mc_Wrong_Feed1","characterId":171,"depth":157,"matrix":[1,0,0,1,-141,-240],"frameCount":28,"kind":"wrong"},
    {"name":"Mc_Wrong_Feed2","characterId":183,"depth":166,"matrix":[1,0,0,1,-141,-26],"frameCount":29,"kind":"wrong"},
    {"name":"Mc_Wrong_Feed3","characterId":195,"depth":172,"matrix":[1,0,0,1,-141,160],"frameCount":28,"kind":"wrong"},
    {"name":"Mc_Right_Feed1","characterId":283,"depth":203,"matrix":[1,0,0,1,-6890,-955],"frameCount":33,"kind":"right"},
    {"name":"Mc_Right_Feed2","characterId":227,"depth":182,"matrix":[1,0,0,1,-489,-1675],"frameCount":25,"kind":"right"},
    {"name":"Mc_Right_Feed3","characterId":263,"depth":199,"matrix":[1,0,0,1,-418,-364],"frameCount":28,"kind":"right"},
    {"name":"Mc_Right_Feed4","characterId":235,"depth":194,"matrix":[1,0,0,1,-597,-864],"frameCount":27,"kind":"right"},
  ],
  drag: {solvedCount: 5, completion: 'main-after-solved', actors: [
    {name: "Scr_1", characterId: 145, depth: 24,
      press: "sprite284_f238_Scr_1_press", release: "sprite284_f238_Scr_1_release_releaseOutside",
      pressFlags: 1024, releaseFlags: 6144, target: {"name":"Tar_1","characterId":141,"depth":18,"matrix":[0.90199,0,0,1.31999,-4118,-1345]},
      sourcePressSha256: "67e2aa95f2383afd14db2fefb4e7b251bccf7a94dd0155b3e5aac80a9a6961d6",
      sourceReleaseSha256: "d1d4ab2e3d771e50edc037349fb7d5570afeff8a0fdb625f16c24f1981dee5da"},
    {name: "Scr_2", characterId: 147, depth: 27,
      press: "sprite284_f238_Scr_2_press", release: "sprite284_f238_Scr_2_release_releaseOutside",
      pressFlags: 1024, releaseFlags: 6144, target: {"name":"Tar_2","characterId":142,"depth":22,"matrix":[0.89999,0,0,1,-4126,64]},
      sourcePressSha256: "67e2aa95f2383afd14db2fefb4e7b251bccf7a94dd0155b3e5aac80a9a6961d6",
      sourceReleaseSha256: "d1d4ab2e3d771e50edc037349fb7d5570afeff8a0fdb625f16c24f1981dee5da"},
    {name: "Scr_3", characterId: 149, depth: 30,
      press: "sprite284_f238_Scr_3_press", release: "sprite284_f238_Scr_3_release_releaseOutside",
      pressFlags: 1024, releaseFlags: 6144, target: {"name":"Tar_3","characterId":139,"depth":14,"matrix":[0.90181,0,0,0.94415,-4128,1270]},
      sourcePressSha256: "67e2aa95f2383afd14db2fefb4e7b251bccf7a94dd0155b3e5aac80a9a6961d6",
      sourceReleaseSha256: "d1d4ab2e3d771e50edc037349fb7d5570afeff8a0fdb625f16c24f1981dee5da"},
    {name: "Scr_4", characterId: 151, depth: 33,
      press: "sprite284_f238_Scr_4_press", release: "sprite284_f238_Scr_4_release_releaseOutside",
      pressFlags: 1024, releaseFlags: 6144, target: {"name":"Tar_4","characterId":140,"depth":16,"matrix":[0.90213,0,0,0.8931,-4138,2402]},
      sourcePressSha256: "67e2aa95f2383afd14db2fefb4e7b251bccf7a94dd0155b3e5aac80a9a6961d6",
      sourceReleaseSha256: "d1d4ab2e3d771e50edc037349fb7d5570afeff8a0fdb625f16c24f1981dee5da"},
    {name: "Scr_5", characterId: 153, depth: 36,
      press: "sprite284_f238_Scr_5_press", release: "sprite284_f238_Scr_5_release_releaseOutside",
      pressFlags: 1024, releaseFlags: 6144, target: {"name":"Tar_5","characterId":142,"depth":20,"matrix":[0.90219,0,0,0.89287,-4118,3477]},
      sourcePressSha256: "67e2aa95f2383afd14db2fefb4e7b251bccf7a94dd0155b3e5aac80a9a6961d6",
      sourceReleaseSha256: "d1d4ab2e3d771e50edc037349fb7d5570afeff8a0fdb625f16c24f1981dee5da"},
  ]},
};

export const SOURCE_FEEDBACK_SUCCESSOR_BINDINGS: readonly DatL3FeedbackBinding[] = [
  DAT_L06_P026_SOURCE_FEEDBACK,
  GEO_L03_P046_SOURCE_FEEDBACK,
  GEO_L06_P052_SOURCE_FEEDBACK,
  NMS_L10_P045_SOURCE_FEEDBACK,
  ALG_L09_P020_SOURCE_FEEDBACK,
  DAT_L04_P024_SOURCE_FEEDBACK,
  NMS_L07_P025_SOURCE_FEEDBACK,
  DAT_L04_P036_SOURCE_FEEDBACK,
  {
    "animationId": "shared-geo001-l11-p039",
    "sourceSha256": "d43aac6fbbff94eb1f3327252313311db0df96b226d87daa130853ac4ef9db84",
    "sourceBytes": 284456,
    "dataSha256": "bd7eac0c70702873cd437512727b507110e45470b952a9414c97f658fd93b99e",
    "main": {
      "name": "animation",
      "characterId": 234,
      "depth": 4,
      "matrix": [
        1,
        0,
        0,
        1,
        8248,
        5666
      ],
      "frameCount": 375,
      "questionFrame": 374
    },
    "answers": [],
    "nmh": {
      "name": "NMHBtn",
      "characterId": 7,
      "depth": 85,
      "matrix": [
        1,
        0,
        0,
        1,
        5559,
        -2991
      ]
    },
    "helpPopup": {
      "name": "Mc_Popup",
      "characterId": 107,
      "depth": 91,
      "matrix": [
        1,
        0,
        0,
        1,
        7615,
        -3886
      ]
    },
    "feedback": [
      {
        "name": "Mc_Wrong_Feed1",
        "characterId": 121,
        "depth": 102,
        "matrix": [
          1,
          0,
          0,
          1,
          -511,
          -1736
        ],
        "frameCount": 31,
        "kind": "wrong"
      },
      {
        "name": "Mc_Wrong_Feed2",
        "characterId": 133,
        "depth": 113,
        "matrix": [
          1,
          0,
          0,
          1,
          -511,
          -454
        ],
        "frameCount": 29,
        "kind": "wrong"
      },
      {
        "name": "Mc_Wrong_Feed3",
        "characterId": 144,
        "depth": 119,
        "matrix": [
          1.0441,
          0,
          0,
          1.0441,
          4,
          -252
        ],
        "frameCount": 29,
        "kind": "wrong"
      },
      {
        "name": "Mc_Right_Feed1",
        "characterId": 233,
        "depth": 191,
        "matrix": [
          1,
          0,
          0,
          1,
          -491,
          -1270
        ],
        "frameCount": 25,
        "kind": "right"
      },
      {
        "name": "Mc_Right_Feed2",
        "characterId": 201,
        "depth": 180,
        "matrix": [
          1,
          0,
          0,
          1,
          9,
          -750
        ],
        "frameCount": 31,
        "kind": "right"
      },
      {
        "name": "Mc_Right_Feed3",
        "characterId": 161,
        "depth": 131,
        "matrix": [
          1,
          0,
          0,
          1,
          -629,
          -336
        ],
        "frameCount": 28,
        "kind": "right"
      },
      {
        "name": "Mc_Right_Feed4",
        "characterId": 175,
        "depth": 141,
        "matrix": [
          1,
          0,
          0,
          1,
          -359,
          93
        ],
        "frameCount": 32,
        "kind": "right"
      }
    ],
    "drag": {
      "actors": [
        {
          "name": "Src_3",
          "characterId": 61,
          "depth": 52,
          "press": "sprite234_f374_Src_3_press",
          "release": "sprite234_f374_Src_3_release_releaseOutside",
          "pressFlags": 1024,
          "releaseFlags": 6144,
          "target": {
            "name": "Tar_3",
            "characterId": 67,
            "depth": 66,
            "matrix": [
              1,
              0,
              0,
              1,
              -1815,
              169
            ]
          },
          "sourcePressSha256": "67e2aa95f2383afd14db2fefb4e7b251bccf7a94dd0155b3e5aac80a9a6961d6",
          "sourceReleaseSha256": "27d173e3b709cb4e38af92ad535609ef5f34a93dda31fe69d3ff1fd199b76e84"
        },
        {
          "name": "Src_2",
          "characterId": 62,
          "depth": 56,
          "press": "sprite234_f374_Src_2_press",
          "release": "sprite234_f374_Src_2_release_releaseOutside",
          "pressFlags": 1024,
          "releaseFlags": 6144,
          "target": {
            "name": "Tar_2",
            "characterId": 69,
            "depth": 68,
            "matrix": [
              1,
              0,
              0,
              1,
              -1835,
              -771
            ]
          },
          "sourcePressSha256": "67e2aa95f2383afd14db2fefb4e7b251bccf7a94dd0155b3e5aac80a9a6961d6",
          "sourceReleaseSha256": "27d173e3b709cb4e38af92ad535609ef5f34a93dda31fe69d3ff1fd199b76e84"
        },
        {
          "name": "Src_1",
          "characterId": 63,
          "depth": 60,
          "press": "sprite234_f374_Src_1_press",
          "release": "sprite234_f374_Src_1_release_releaseOutside",
          "pressFlags": 1024,
          "releaseFlags": 6144,
          "target": {
            "name": "Tar_1",
            "characterId": 71,
            "depth": 70,
            "matrix": [
              1,
              0,
              0,
              -1,
              -694,
              -866
            ]
          },
          "sourcePressSha256": "67e2aa95f2383afd14db2fefb4e7b251bccf7a94dd0155b3e5aac80a9a6961d6",
          "sourceReleaseSha256": "27d173e3b709cb4e38af92ad535609ef5f34a93dda31fe69d3ff1fd199b76e84"
        }
      ],
      "rectangle": {
        "name": "Mc_Rect",
        "characterId": 80,
        "depth": 78,
        "matrix": [
          1.1284,
          0,
          0,
          1.1284,
          -5450,
          -1646
        ],
        "frameCount": 16
      },
      "solvedCount": 3
    }
  },
  {
    "animationId": "shared-geo001-l11-p040",
    "sourceSha256": "10a3273381a4528b6108efd73a17295280dee46d5812de69231db5a3500c78c6",
    "sourceBytes": 263401,
    "dataSha256": "a7f180161a8967eeb6f40d1235ecde2d74a2a316cb1d12a2ea1e2801d4804ebd",
    "main": {
      "name": "animation",
      "characterId": 236,
      "depth": 4,
      "matrix": [
        1,
        0,
        0,
        1,
        8248,
        5666
      ],
      "frameCount": 324,
      "questionFrame": 323
    },
    "answers": [],
    "nmh": {
      "name": "NMHBtn",
      "characterId": 8,
      "depth": 12,
      "matrix": [
        1,
        0,
        0,
        1,
        5559,
        -2991
      ]
    },
    "helpPopup": {
      "name": "Mc_Popup",
      "characterId": 235,
      "depth": 196,
      "matrix": [
        1,
        0,
        0,
        1,
        7615,
        -3886
      ]
    },
    "feedback": [
      {
        "name": "Mc_Wrong_Feed1",
        "characterId": 91,
        "depth": 89,
        "matrix": [
          1,
          0,
          0,
          1,
          -511,
          -1736
        ],
        "frameCount": 31,
        "kind": "wrong"
      },
      {
        "name": "Mc_Wrong_Feed2",
        "characterId": 103,
        "depth": 100,
        "matrix": [
          1,
          0,
          0,
          1,
          -511,
          -454
        ],
        "frameCount": 29,
        "kind": "wrong"
      },
      {
        "name": "Mc_Wrong_Feed3",
        "characterId": 114,
        "depth": 106,
        "matrix": [
          1.0441,
          0,
          0,
          1.0441,
          4,
          -252
        ],
        "frameCount": 29,
        "kind": "wrong"
      },
      {
        "name": "Mc_Right_Feed1",
        "characterId": 203,
        "depth": 178,
        "matrix": [
          1,
          0,
          0,
          1,
          -491,
          -1270
        ],
        "frameCount": 25,
        "kind": "right"
      },
      {
        "name": "Mc_Right_Feed2",
        "characterId": 171,
        "depth": 167,
        "matrix": [
          1,
          0,
          0,
          1,
          9,
          -750
        ],
        "frameCount": 31,
        "kind": "right"
      },
      {
        "name": "Mc_Right_Feed3",
        "characterId": 131,
        "depth": 118,
        "matrix": [
          1,
          0,
          0,
          1,
          -629,
          -336
        ],
        "frameCount": 28,
        "kind": "right"
      },
      {
        "name": "Mc_Right_Feed4",
        "characterId": 145,
        "depth": 128,
        "matrix": [
          1,
          0,
          0,
          1,
          -359,
          93
        ],
        "frameCount": 32,
        "kind": "right"
      }
    ],
    "drag": {
      "actors": [
        {
          "name": "Src_1",
          "characterId": 62,
          "depth": 65,
          "press": "sprite236_f323_Src_1_press",
          "release": "sprite236_f323_Src_1_release_releaseOutside",
          "pressFlags": 1024,
          "releaseFlags": 6144,
          "target": {
            "name": "Tar_1",
            "characterId": 66,
            "depth": 77,
            "matrix": [
              1.34566,
              0,
              0,
              2.12172,
              1181,
              1179
            ]
          },
          "sourcePressSha256": "67e2aa95f2383afd14db2fefb4e7b251bccf7a94dd0155b3e5aac80a9a6961d6",
          "sourceReleaseSha256": "27d173e3b709cb4e38af92ad535609ef5f34a93dda31fe69d3ff1fd199b76e84"
        },
        {
          "name": "Src_2",
          "characterId": 63,
          "depth": 69,
          "press": "sprite236_f323_Src_2_press",
          "release": "sprite236_f323_Src_2_release_releaseOutside",
          "pressFlags": 1024,
          "releaseFlags": 6144,
          "target": {
            "name": "Tar_2",
            "characterId": 68,
            "depth": 79,
            "matrix": [
              1.30612,
              0,
              0,
              2.33449,
              1136,
              2084
            ]
          },
          "sourcePressSha256": "67e2aa95f2383afd14db2fefb4e7b251bccf7a94dd0155b3e5aac80a9a6961d6",
          "sourceReleaseSha256": "27d173e3b709cb4e38af92ad535609ef5f34a93dda31fe69d3ff1fd199b76e84"
        },
        {
          "name": "Src_3",
          "characterId": 64,
          "depth": 73,
          "press": "sprite236_f323_Src_3_press",
          "release": "sprite236_f323_Src_3_release_releaseOutside",
          "pressFlags": 1024,
          "releaseFlags": 6144,
          "target": {
            "name": "Tar_3",
            "characterId": 70,
            "depth": 81,
            "matrix": [
              0.7093,
              0,
              0,
              1,
              101,
              2109
            ]
          },
          "sourcePressSha256": "67e2aa95f2383afd14db2fefb4e7b251bccf7a94dd0155b3e5aac80a9a6961d6",
          "sourceReleaseSha256": "27d173e3b709cb4e38af92ad535609ef5f34a93dda31fe69d3ff1fd199b76e84"
        }
      ],
      "rectangle": {
        "name": "Mc_Rect",
        "characterId": 60,
        "depth": 58,
        "matrix": [
          1.12868,
          0,
          0,
          1.12868,
          -5460,
          -1638
        ],
        "frameCount": 22
      },
      "solvedCount": 3
    }
  },
  {
    "animationId": "shared-geo001-l11-p041",
    "sourceSha256": "57427dbb3a19b476eda0cb21a02bea0588be15bc61ec070e9cfa695738157ba7",
    "sourceBytes": 274378,
    "dataSha256": "3c9b5717a08a04d8262841719ee77592bc514c894f60b645405277c343f6b995",
    "main": {
      "name": "animation",
      "characterId": 289,
      "depth": 4,
      "matrix": [
        1,
        0,
        0,
        1,
        8248,
        5666
      ],
      "frameCount": 358,
      "questionFrame": 356
    },
    "answers": [],
    "nmh": {
      "name": "NMHBtn",
      "characterId": 8,
      "depth": 90,
      "matrix": [
        1,
        0,
        0,
        1,
        5563,
        -2990
      ]
    },
    "helpPopup": {
      "name": "Mc_Popup",
      "characterId": 162,
      "depth": 139,
      "matrix": [
        1,
        0,
        0,
        1,
        7615,
        -3886
      ]
    },
    "feedback": [
      {
        "name": "Mc_Wrong_Feed1",
        "characterId": 176,
        "depth": 150,
        "matrix": [
          1,
          0,
          0,
          1,
          -511,
          -1736
        ],
        "frameCount": 31,
        "kind": "wrong"
      },
      {
        "name": "Mc_Wrong_Feed2",
        "characterId": 188,
        "depth": 161,
        "matrix": [
          1,
          0,
          0,
          1,
          -511,
          -454
        ],
        "frameCount": 29,
        "kind": "wrong"
      },
      {
        "name": "Mc_Wrong_Feed3",
        "characterId": 199,
        "depth": 167,
        "matrix": [
          1.0441,
          0,
          0,
          1.0441,
          4,
          -252
        ],
        "frameCount": 29,
        "kind": "wrong"
      },
      {
        "name": "Mc_Right_Feed1",
        "characterId": 288,
        "depth": 239,
        "matrix": [
          1,
          0,
          0,
          1,
          -491,
          -1270
        ],
        "frameCount": 25,
        "kind": "right"
      },
      {
        "name": "Mc_Right_Feed2",
        "characterId": 256,
        "depth": 228,
        "matrix": [
          1,
          0,
          0,
          1,
          9,
          -750
        ],
        "frameCount": 31,
        "kind": "right"
      },
      {
        "name": "Mc_Right_Feed3",
        "characterId": 216,
        "depth": 179,
        "matrix": [
          1,
          0,
          0,
          1,
          -629,
          -336
        ],
        "frameCount": 28,
        "kind": "right"
      },
      {
        "name": "Mc_Right_Feed4",
        "characterId": 230,
        "depth": 189,
        "matrix": [
          1,
          0,
          0,
          1,
          -359,
          93
        ],
        "frameCount": 32,
        "kind": "right"
      }
    ],
    "drag": {
      "actors": [
        {
          "name": "Src_1",
          "characterId": 83,
          "depth": 113,
          "press": "sprite289_f356_Src_1_press",
          "release": "sprite289_f356_Src_1_release_releaseOutside",
          "pressFlags": 1024,
          "releaseFlags": 6144,
          "target": {
            "name": "Tar_1",
            "characterId": 100,
            "depth": 137,
            "matrix": [
              1,
              0,
              0,
              1,
              -93,
              -261
            ]
          },
          "sourcePressSha256": "67e2aa95f2383afd14db2fefb4e7b251bccf7a94dd0155b3e5aac80a9a6961d6",
          "sourceReleaseSha256": "71cdcda2c6335d81255229b60f9f936c180684e972b391ba68fdbe7d883b6440"
        },
        {
          "name": "Src_2",
          "characterId": 86,
          "depth": 117,
          "press": "sprite289_f356_Src_2_press",
          "release": "sprite289_f356_Src_2_release_releaseOutside",
          "pressFlags": 1024,
          "releaseFlags": 6144,
          "target": {
            "name": "Tar_2",
            "characterId": 94,
            "depth": 131,
            "matrix": [
              1,
              0,
              0,
              1,
              983,
              -269
            ]
          },
          "sourcePressSha256": "67e2aa95f2383afd14db2fefb4e7b251bccf7a94dd0155b3e5aac80a9a6961d6",
          "sourceReleaseSha256": "71cdcda2c6335d81255229b60f9f936c180684e972b391ba68fdbe7d883b6440"
        },
        {
          "name": "Src_4",
          "characterId": 89,
          "depth": 121,
          "press": "sprite289_f356_Src_4_press",
          "release": "sprite289_f356_Src_4_release_releaseOutside",
          "pressFlags": 1024,
          "releaseFlags": 6144,
          "target": {
            "name": "Tar_4",
            "characterId": 96,
            "depth": 133,
            "matrix": [
              1,
              0,
              0,
              1,
              -144,
              299
            ]
          },
          "sourcePressSha256": "67e2aa95f2383afd14db2fefb4e7b251bccf7a94dd0155b3e5aac80a9a6961d6",
          "sourceReleaseSha256": "71cdcda2c6335d81255229b60f9f936c180684e972b391ba68fdbe7d883b6440"
        },
        {
          "name": "Src_3",
          "characterId": 92,
          "depth": 126,
          "press": "sprite289_f356_Src_3_press",
          "release": "sprite289_f356_Src_3_release_releaseOutside",
          "pressFlags": 1024,
          "releaseFlags": 6144,
          "target": {
            "name": "Tar_3",
            "characterId": 98,
            "depth": 135,
            "matrix": [
              1,
              0,
              0,
              1,
              1113,
              394
            ]
          },
          "sourcePressSha256": "67e2aa95f2383afd14db2fefb4e7b251bccf7a94dd0155b3e5aac80a9a6961d6",
          "sourceReleaseSha256": "71cdcda2c6335d81255229b60f9f936c180684e972b391ba68fdbe7d883b6440"
        }
      ],
      "rectangle": {
        "name": "Mc_Rect",
        "characterId": 75,
        "depth": 98,
        "matrix": [
          1,
          0,
          0,
          1,
          1065,
          55
        ],
        "frameCount": 25
      },
      "solvedCount": 4
    }
  },
  {
    "animationId": "shared-alg001-l12-p037",
    "sourceSha256": "efe957ce9a0d26481e4474c6368fd82c8bf3771714d5b9e880f73a18147960e5",
    "sourceBytes": 160392,
    "dataSha256": "fb69517cdd26aa65fced3e62929dda6f6b9bdab8f77b7dfdfbe7843e27b2e09a",
    "main": {
      "name": "animation",
      "characterId": 233,
      "depth": 3,
      "matrix": [
        1,
        0,
        0,
        1,
        8248,
        5666
      ],
      "frameCount": 157,
      "questionFrame": 39
    },
    "answers": [
      {
        "name": "AnsBtn1",
        "characterId": 63,
        "depth": 106,
        "matrix": [
          1.67323,
          0,
          0,
          1.28458,
          2652,
          -842
        ],
        "script": "button63_release"
      },
      {
        "name": "AnsBtn2",
        "characterId": 64,
        "depth": 108,
        "matrix": [
          1.69778,
          0,
          0,
          1.28458,
          2632,
          -2162
        ],
        "script": "button64_release"
      },
      {
        "name": "AnsBtn3",
        "characterId": 63,
        "depth": 110,
        "matrix": [
          1.51097,
          0,
          0,
          1.28458,
          2504,
          367
        ],
        "script": "button63_release"
      },
      {
        "name": "AnsBtn4",
        "characterId": 63,
        "depth": 112,
        "matrix": [
          1.52568,
          0,
          0,
          1.78285,
          2533,
          1649
        ],
        "script": "button63_release"
      }
    ],
    "nmh": {
      "name": "NMHBtn",
      "characterId": 8,
      "depth": 114,
      "matrix": [
        1,
        0,
        0,
        1,
        5639,
        -3651
      ]
    },
    "helpPopup": {
      "name": "Mc_Popup",
      "characterId": 228,
      "depth": 228,
      "matrix": [
        1,
        0,
        0,
        1,
        7634,
        -3297
      ]
    },
    "feedback": [
      {
        "name": "Mc_Wrong_Feed2",
        "characterId": 88,
        "depth": 120,
        "matrix": [
          1.0441,
          0,
          0,
          1.0441,
          -57,
          66
        ],
        "kind": "wrong",
        "frameCount": 29,
        "holdFrame": 23
      },
      {
        "name": "Mc_Wrong_Feed3",
        "characterId": 102,
        "depth": 133,
        "matrix": [
          1,
          0,
          0,
          1,
          -52,
          318
        ],
        "kind": "wrong",
        "frameCount": 28,
        "holdFrame": 20
      },
      {
        "name": "Mc_Wrong_Feed1",
        "characterId": 122,
        "depth": 143,
        "matrix": [
          1,
          0,
          0,
          1,
          -60,
          -261
        ],
        "kind": "wrong",
        "frameCount": 28,
        "holdFrame": 23
      },
      {
        "name": "Mc_Right_Feed3",
        "characterId": 139,
        "depth": 149,
        "matrix": [
          1,
          0,
          0,
          1,
          117,
          -408
        ],
        "kind": "right",
        "frameCount": 28
      },
      {
        "name": "Mc_Right_Feed4",
        "characterId": 153,
        "depth": 159,
        "matrix": [
          1,
          0,
          0,
          1,
          387,
          21
        ],
        "kind": "right",
        "frameCount": 32
      },
      {
        "name": "Mc_Right_Feed2",
        "characterId": 173,
        "depth": 198,
        "matrix": [
          1,
          0,
          0,
          1,
          -54,
          -799
        ],
        "kind": "right",
        "frameCount": 33
      },
      {
        "name": "Mc_Right_Feed1",
        "characterId": 205,
        "depth": 216,
        "matrix": [
          1,
          0,
          0,
          1,
          255,
          -1342
        ],
        "kind": "right",
        "frameCount": 25
      }
    ]
  },
  {
    "animationId": "shared-alg001-l12-p038",
    "sourceSha256": "282bc9dcee2a227312fb2e6b046e22c6f2ec88855affb438a7fb3907707cbb69",
    "sourceBytes": 760405,
    "dataSha256": "da798b3a7f1410af761020e848f9bb12cded47db51d70985c740a339faca7c3d",
    "main": {
      "name": "animation",
      "characterId": 250,
      "depth": 3,
      "matrix": [
        1,
        0,
        0,
        1,
        8248,
        5666
      ],
      "frameCount": 138,
      "questionFrame": 35
    },
    "answers": [
      {
        "name": "AnsBtn1",
        "characterId": 67,
        "depth": 107,
        "matrix": [
          1.67323,
          0,
          0,
          1.28458,
          2634,
          -842
        ],
        "script": "button67_release"
      },
      {
        "name": "AnsBtn2",
        "characterId": 68,
        "depth": 109,
        "matrix": [
          1.91312,
          0,
          0,
          1.28458,
          2849,
          1589
        ],
        "script": "button68_release"
      },
      {
        "name": "AnsBtn3",
        "characterId": 67,
        "depth": 111,
        "matrix": [
          1.51097,
          0,
          0,
          1.28458,
          2504,
          367
        ],
        "script": "button67_release"
      },
      {
        "name": "AnsBtn4",
        "characterId": 67,
        "depth": 113,
        "matrix": [
          1.98785,
          0,
          0,
          1.28798,
          2896,
          -2148
        ],
        "script": "button67_release"
      }
    ],
    "nmh": {
      "name": "NMHBtn",
      "characterId": 8,
      "depth": 115,
      "matrix": [
        1,
        0,
        0,
        1,
        5639,
        -3651
      ]
    },
    "helpPopup": {
      "name": "Mc_Popup",
      "characterId": 246,
      "depth": 184,
      "matrix": [
        1,
        0,
        0,
        1,
        7634,
        -3257
      ]
    },
    "feedback": [
      {
        "name": "Mc_Wrong_Feed1",
        "characterId": 95,
        "depth": 121,
        "matrix": [
          1,
          0,
          0,
          1,
          -70,
          -1465
        ],
        "kind": "wrong",
        "frameCount": 31,
        "holdFrame": 22
      },
      {
        "name": "Mc_Wrong_Feed2",
        "characterId": 110,
        "depth": 133,
        "matrix": [
          1,
          0,
          0,
          1,
          -70,
          -183
        ],
        "kind": "wrong",
        "frameCount": 29,
        "holdFrame": 20
      },
      {
        "name": "Mc_Wrong_Feed3",
        "characterId": 125,
        "depth": 139,
        "matrix": [
          1,
          0,
          0,
          1,
          -70,
          3
        ],
        "kind": "wrong",
        "frameCount": 28,
        "holdFrame": 21
      },
      {
        "name": "Mc_Right_Feed4",
        "characterId": 159,
        "depth": 150,
        "matrix": [
          1,
          0,
          0,
          1,
          90,
          -311
        ],
        "kind": "right",
        "frameCount": 27
      },
      {
        "name": "Mc_Right_Feed1",
        "characterId": 171,
        "depth": 159,
        "matrix": [
          1,
          0,
          0,
          1,
          82,
          -1151
        ],
        "kind": "right",
        "frameCount": 27
      },
      {
        "name": "Mc_Right_Feed2",
        "characterId": 199,
        "depth": 164,
        "matrix": [
          1,
          0,
          0,
          1,
          -239,
          -991
        ],
        "kind": "right",
        "frameCount": 28
      },
      {
        "name": "Mc_Right_Feed5",
        "characterId": 211,
        "depth": 168,
        "matrix": [
          1,
          0,
          0,
          1,
          81,
          -993
        ],
        "kind": "right",
        "frameCount": 25
      },
      {
        "name": "Mc_Right_Feed3",
        "characterId": 222,
        "depth": 178,
        "matrix": [
          1,
          0,
          0,
          1,
          100,
          -591
        ],
        "kind": "right",
        "frameCount": 28
      }
    ]
  },
  {
    "animationId": "shared-alg001-l12-p039",
    "sourceSha256": "b8f0c0b3ad3d82496e50f4be8dbfabf013f76f212a78195bd395ef156626f9a7",
    "sourceBytes": 211051,
    "dataSha256": "582fa254a0993eff25772889bd8a26a80ac32eb157dced20533147c974e6e79d",
    "main": {
      "name": "animation",
      "characterId": 250,
      "depth": 3,
      "matrix": [
        1,
        0,
        0,
        1,
        8248,
        5666
      ],
      "frameCount": 142,
      "questionFrame": 37
    },
    "answers": [
      {
        "name": "AnsBtn1",
        "characterId": 62,
        "depth": 102,
        "matrix": [
          1.93878,
          0,
          0,
          1.28458,
          2859,
          1589
        ],
        "script": "button62_release"
      },
      {
        "name": "AnsBtn2",
        "characterId": 63,
        "depth": 104,
        "matrix": [
          1.91312,
          0,
          0,
          1.28458,
          2821,
          -849
        ],
        "script": "button63_release"
      },
      {
        "name": "AnsBtn3",
        "characterId": 62,
        "depth": 106,
        "matrix": [
          1.51097,
          0,
          0,
          1.28458,
          2504,
          367
        ],
        "script": "button62_release"
      },
      {
        "name": "AnsBtn4",
        "characterId": 62,
        "depth": 108,
        "matrix": [
          1.98785,
          0,
          0,
          1.28798,
          2896,
          -2148
        ],
        "script": "button62_release"
      }
    ],
    "nmh": {
      "name": "NMHBtn",
      "characterId": 8,
      "depth": 110,
      "matrix": [
        1,
        0,
        0,
        1,
        5639,
        -3651
      ]
    },
    "helpPopup": {
      "name": "Mc_Popup",
      "characterId": 246,
      "depth": 198,
      "matrix": [
        1,
        0,
        0,
        1,
        7634,
        -3237
      ]
    },
    "feedback": [
      {
        "name": "Mc_Wrong_Feed1",
        "characterId": 90,
        "depth": 116,
        "matrix": [
          1,
          0,
          0,
          1,
          -206,
          -1859
        ],
        "kind": "wrong",
        "frameCount": 31,
        "holdFrame": 22
      },
      {
        "name": "Mc_Wrong_Feed3",
        "characterId": 104,
        "depth": 128,
        "matrix": [
          1.0441,
          0,
          0,
          1.0441,
          -211,
          -643
        ],
        "kind": "wrong",
        "frameCount": 29,
        "holdFrame": 23
      },
      {
        "name": "Mc_Wrong_Feed2",
        "characterId": 124,
        "depth": 141,
        "matrix": [
          1,
          0,
          0,
          1,
          -214,
          -1370
        ],
        "kind": "wrong",
        "frameCount": 28,
        "holdFrame": 23
      },
      {
        "name": "Mc_Right_Feed3",
        "characterId": 141,
        "depth": 147,
        "matrix": [
          1,
          0,
          0,
          1,
          -454,
          -193
        ],
        "kind": "right",
        "frameCount": 28
      },
      {
        "name": "Mc_Right_Feed2",
        "characterId": 162,
        "depth": 157,
        "matrix": [
          1,
          0,
          0,
          1,
          -625,
          -584
        ],
        "kind": "right",
        "frameCount": 33
      },
      {
        "name": "Mc_Right_Feed4",
        "characterId": 188,
        "depth": 175,
        "matrix": [
          1,
          0,
          0,
          1,
          184,
          -607
        ],
        "kind": "right",
        "frameCount": 31
      },
      {
        "name": "Mc_Right_Feed1",
        "characterId": 220,
        "depth": 186,
        "matrix": [
          1,
          0,
          0,
          1,
          -316,
          -1127
        ],
        "kind": "right",
        "frameCount": 25
      }
    ]
  },
{
  "animationId": "shared-dat001-l01-p034",
  "sourceSha256": "a48736adc9382074e56ecd9e8dc7c9b443158f7cbb43139b794d29987a4e7961",
  "sourceBytes": 618297,
  "dataSha256": "20ab32475c22615885905321eb86270954ec0963855494354269764bdcef9c27",
  "main": {
    "name": "animation",
    "characterId": 286,
    "depth": 2,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 237,
    "questionFrame": 63
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 43,
      "depth": 69,
      "matrix": [
        0.58255,
        0,
        0,
        1.29526,
        40,
        -1321
      ],
      "script": "button43_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 43,
      "depth": 71,
      "matrix": [
        0.63953,
        0,
        0,
        1.29526,
        109,
        -551
      ],
      "script": "button43_release"
    },
    {
      "name": "AnsBtn3",
      "characterId": 44,
      "depth": 73,
      "matrix": [
        0.63953,
        0,
        0,
        1.29526,
        109,
        279
      ],
      "script": "button44_release"
    },
    {
      "name": "AnsBtn4",
      "characterId": 43,
      "depth": 75,
      "matrix": [
        0.63953,
        0,
        0,
        1.29526,
        109,
        1079
      ],
      "script": "button43_release"
    }
  ],
  "nmh": {
    "name": "NMHBtn",
    "characterId": 8,
    "depth": 63,
    "matrix": [
      1,
      0,
      0,
      1,
      2105,
      -3526
    ]
  },
  "helpPopup": {
    "name": "Mc_Popup",
    "characterId": 88,
    "depth": 77,
    "matrix": [
      1,
      0,
      0,
      1,
      7615,
      -4126
    ]
  },
  "feedback": [
    {
      "name": "Mc_Wrong_Feed1",
      "characterId": 119,
      "depth": 94,
      "matrix": [
        1,
        0,
        0,
        1,
        -241,
        -65
      ],
      "kind": "wrong",
      "frameCount": 28,
      "holdFrame": 21
    },
    {
      "name": "Mc_Wrong_Feed2",
      "characterId": 104,
      "depth": 88,
      "matrix": [
        1,
        0,
        0,
        1,
        -241,
        -251
      ],
      "kind": "wrong",
      "frameCount": 29,
      "holdFrame": 20
    },
    {
      "name": "Mc_Wrong_Feed3",
      "characterId": 150,
      "depth": 105,
      "matrix": [
        1,
        0,
        0,
        1,
        -229,
        -443
      ],
      "kind": "wrong",
      "frameCount": 28,
      "holdFrame": 22
    },
    {
      "name": "Mc_Right_Feed1",
      "characterId": 203,
      "depth": 119,
      "matrix": [
        1,
        0,
        0,
        1,
        -280,
        -2646
      ],
      "kind": "right",
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed2",
      "characterId": 219,
      "depth": 128,
      "matrix": [
        1,
        0,
        0,
        1,
        -271,
        -886
      ],
      "kind": "right",
      "frameCount": 28
    },
    {
      "name": "Mc_Right_Feed3",
      "characterId": 266,
      "depth": 187,
      "matrix": [
        1,
        0,
        0,
        1,
        -262,
        -797
      ],
      "kind": "right",
      "frameCount": 33
    },
    {
      "name": "Mc_Right_Feed4",
      "characterId": 245,
      "depth": 148,
      "matrix": [
        1,
        0,
        0,
        1,
        -261,
        -457
      ],
      "kind": "right",
      "frameCount": 32
    }
  ]
},
{
  "animationId": "shared-dat001-l01-p035",
  "sourceSha256": "1ecbae4f759e6553cf67e9b9754260d43c0ecbf467a5d5396c824e078f47f53d",
  "sourceBytes": 849358,
  "dataSha256": "59500bb945b505a7197fef0c1c2796185a552b73ea618bdca4bbc1664fad919b",
  "main": {
    "name": "animation",
    "characterId": 298,
    "depth": 2,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 210,
    "questionFrame": 61
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 32,
      "depth": 54,
      "matrix": [
        0.58255,
        0,
        0,
        1.29526,
        3440,
        -931
      ],
      "script": "button32_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 33,
      "depth": 56,
      "matrix": [
        0.63953,
        0,
        0,
        1.29526,
        3519,
        -121
      ],
      "script": "button33_release"
    },
    {
      "name": "AnsBtn3",
      "characterId": 32,
      "depth": 58,
      "matrix": [
        0.63953,
        0,
        0,
        1.29526,
        3519,
        679
      ],
      "script": "button32_release"
    },
    {
      "name": "AnsBtn4",
      "characterId": 32,
      "depth": 60,
      "matrix": [
        0.63953,
        0,
        0,
        1.29526,
        3549,
        1479
      ],
      "script": "button32_release"
    }
  ],
  "nmh": {
    "name": "NMHBtn",
    "characterId": 8,
    "depth": 62,
    "matrix": [
      1,
      0,
      0,
      1,
      5073,
      -3582
    ]
  },
  "helpPopup": {
    "name": "Mc_Popup",
    "characterId": 291,
    "depth": 163,
    "matrix": [
      1,
      0,
      0,
      1,
      6785,
      -3317
    ]
  },
  "feedback": [
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 60,
      "depth": 68,
      "matrix": [
        1,
        0,
        0,
        1,
        -241,
        -1493
      ],
      "frameCount": 31,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 74,
      "depth": 80,
      "matrix": [
        1.0441,
        0,
        0,
        1.0441,
        -246,
        -677
      ],
      "frameCount": 29,
      "holdFrame": 23
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 87,
      "depth": 93,
      "matrix": [
        1,
        0,
        0,
        1,
        -241,
        -425
      ],
      "frameCount": 28,
      "holdFrame": 20
    },
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 178,
      "depth": 126,
      "matrix": [
        1,
        0,
        0,
        1,
        -241,
        334
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 113,
      "depth": 103,
      "matrix": [
        1,
        0,
        0,
        1,
        -251,
        134
      ],
      "frameCount": 31
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 214,
      "depth": 140,
      "matrix": [
        1,
        0,
        0,
        1,
        -570,
        -346
      ],
      "frameCount": 28
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 186,
      "depth": 135,
      "matrix": [
        1,
        0,
        0,
        1,
        -249,
        -506
      ],
      "frameCount": 27
    }
  ]
},
{
  "animationId": "shared-dat001-l01-p037",
  "sourceSha256": "959e09ad6905628835e1f0810c708cd7a71bb1d7d8425a68b423f2cff3ff7143",
  "sourceBytes": 437201,
  "dataSha256": "2afa87952454acd869395f76e43fb7471f97d6338c720d0a17e21b04810c0b90",
  "main": {
    "name": "animation",
    "characterId": 215,
    "depth": 2,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 268,
    "questionFrame": 48
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 41,
      "depth": 53,
      "matrix": [
        0.88922,
        0,
        0,
        1.28458,
        3068,
        -642
      ],
      "script": "button41_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 41,
      "depth": 55,
      "matrix": [
        0.98622,
        0,
        0,
        1.28458,
        3108,
        -1962
      ],
      "script": "button41_release"
    },
    {
      "name": "AnsBtn3",
      "characterId": 41,
      "depth": 57,
      "matrix": [
        0.80247,
        0,
        0,
        1.28458,
        2999,
        567
      ],
      "script": "button41_release"
    },
    {
      "name": "AnsBtn4",
      "characterId": 42,
      "depth": 59,
      "matrix": [
        0.84071,
        0,
        0,
        1.78285,
        3029,
        1849
      ],
      "script": "button42_release"
    }
  ],
  "nmh": {
    "name": "NMHBtn",
    "characterId": 8,
    "depth": 84,
    "matrix": [
      1,
      0,
      0,
      1,
      5639,
      -3651
    ]
  },
  "helpPopup": {
    "name": "Mc_Popup",
    "characterId": 65,
    "depth": 61,
    "matrix": [
      1,
      0,
      0,
      1,
      7634,
      -3297
    ]
  },
  "feedback": [
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 110,
      "depth": 115,
      "matrix": [
        1,
        0,
        0,
        1,
        -261,
        -445
      ],
      "frameCount": 28,
      "holdFrame": 20
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 97,
      "depth": 102,
      "matrix": [
        1.0441,
        0,
        0,
        1.0441,
        -266,
        -697
      ],
      "frameCount": 29,
      "holdFrame": 23
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 83,
      "depth": 90,
      "matrix": [
        1,
        0,
        0,
        1,
        -261,
        -1513
      ],
      "frameCount": 31,
      "holdFrame": 22
    },
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 168,
      "depth": 136,
      "matrix": [
        1,
        0,
        0,
        1,
        -241,
        -1657
      ],
      "frameCount": 25
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 209,
      "depth": 157,
      "matrix": [
        1,
        0,
        0,
        1,
        -249,
        -506
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 136,
      "depth": 125,
      "matrix": [
        1,
        0,
        0,
        1,
        -251,
        134
      ],
      "frameCount": 31
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 201,
      "depth": 148,
      "matrix": [
        1,
        0,
        0,
        1,
        -241,
        334
      ],
      "frameCount": 27
    }
  ]
},
{
  "animationId": "shared-geo001-l05-p036",
  "sourceSha256": "231eb33bb5d06fcd5b79e4f3f7bd942e1de85ba26b9cb32c958a4b93093f8293",
  "sourceBytes": 203310,
  "dataSha256": "1fa20a2c3101efd0015eec4f3f9312a4d98fdfa5549cf2759460e4282a850932",
  "main": {
    "name": "animation",
    "characterId": 221,
    "depth": 3,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 271,
    "questionFrame": 45
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 196,
      "depth": 41,
      "matrix": [
        0.61853,
        0,
        0,
        1.72153,
        1488,
        -1678
      ],
      "script": "button196_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 195,
      "depth": 39,
      "matrix": [
        0.60681,
        0,
        0,
        1.76064,
        1471,
        330
      ],
      "script": "button195_release"
    },
    {
      "name": "AnsBtn3",
      "characterId": 196,
      "depth": 45,
      "matrix": [
        0.60841,
        0,
        0,
        1.82912,
        1475,
        -681
      ],
      "script": "button196_release"
    },
    {
      "name": "AnsBtn4",
      "characterId": 196,
      "depth": 43,
      "matrix": [
        0.63834,
        0,
        0,
        1.72153,
        1520,
        1343
      ],
      "script": "button196_release"
    }
  ],
  "nmh": {
    "name": "NMHBtn",
    "characterId": 57,
    "depth": 86,
    "matrix": [
      1,
      0,
      0,
      1,
      5639,
      -3131
    ]
  },
  "helpPopup": {
    "name": "Mc_Popup",
    "characterId": 207,
    "depth": 92,
    "matrix": [
      1,
      0,
      0,
      1,
      7615,
      -3206
    ]
  },
  "feedback": [
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 92,
      "depth": 115,
      "matrix": [
        1,
        0,
        0,
        1,
        -241,
        -1534
      ],
      "frameCount": 31,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 106,
      "depth": 127,
      "matrix": [
        1.0441,
        0,
        0,
        1.0441,
        -246,
        -718
      ],
      "frameCount": 29,
      "holdFrame": 23
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 119,
      "depth": 140,
      "matrix": [
        1,
        0,
        0,
        1,
        -241,
        -466
      ],
      "frameCount": 28,
      "holdFrame": 20
    },
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 166,
      "depth": 207,
      "matrix": [
        1,
        0,
        0,
        1,
        -231,
        194
      ],
      "frameCount": 28
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 133,
      "depth": 150,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        -457
      ],
      "frameCount": 32
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 153,
      "depth": 189,
      "matrix": [
        1,
        0,
        0,
        1,
        -222,
        -797
      ],
      "frameCount": 33
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 182,
      "depth": 213,
      "matrix": [
        1,
        0,
        0,
        1,
        -231,
        -886
      ],
      "frameCount": 28
    }
  ]
},
{
  "animationId": "shared-geo001-l05-p037",
  "sourceSha256": "508fb4208e9207091a7524a8e858ece6f504e39b2c1c4857dd276544663e15c6",
  "sourceBytes": 469165,
  "dataSha256": "edfe3a6c8512f808035ead08f8559b6ac87dd18c11a1aa4bdff99e2400ed7fd0",
  "main": {
    "name": "animation",
    "characterId": 277,
    "depth": 3,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 297,
    "questionFrame": 45
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 251,
      "depth": 41,
      "matrix": [
        0.67126,
        0,
        0,
        1.72153,
        1568,
        -1678
      ],
      "script": "button251_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 250,
      "depth": 39,
      "matrix": [
        0.65956,
        0,
        0,
        1.76064,
        1551,
        330
      ],
      "script": "button250_release"
    },
    {
      "name": "AnsBtn3",
      "characterId": 252,
      "depth": 45,
      "matrix": [
        0.66768,
        0,
        0,
        1.82912,
        1565,
        -681
      ],
      "script": "button252_release"
    },
    {
      "name": "AnsBtn4",
      "characterId": 252,
      "depth": 43,
      "matrix": [
        0.68433,
        0,
        0,
        1.72153,
        1590,
        1343
      ],
      "script": "button252_release"
    }
  ],
  "nmh": {
    "name": "NMHBtn",
    "characterId": 57,
    "depth": 83,
    "matrix": [
      1,
      0,
      0,
      1,
      5639,
      -3131
    ]
  },
  "helpPopup": {
    "name": "Mc_Popup",
    "characterId": 263,
    "depth": 89,
    "matrix": [
      1,
      0,
      0,
      1,
      7615,
      -3346
    ]
  },
  "feedback": [
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 138,
      "depth": 129,
      "matrix": [
        1,
        0,
        0,
        1,
        -209,
        -423
      ],
      "frameCount": 28,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 92,
      "depth": 112,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        -231
      ],
      "frameCount": 29,
      "holdFrame": 20
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 107,
      "depth": 118,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        -45
      ],
      "frameCount": 28,
      "holdFrame": 21
    },
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 196,
      "depth": 150,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        -1637
      ],
      "frameCount": 25
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 237,
      "depth": 171,
      "matrix": [
        1,
        0,
        0,
        1,
        -229,
        -486
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 164,
      "depth": 139,
      "matrix": [
        1,
        0,
        0,
        1,
        -231,
        154
      ],
      "frameCount": 31
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 229,
      "depth": 162,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        354
      ],
      "frameCount": 27
    }
  ]
},
{
  "animationId": "shared-geo001-l05-p038",
  "sourceSha256": "b3c27affb0f66456d8c74da6194d0e0f2320d0a1a66142f4fa89800e95acc74c",
  "sourceBytes": 567314,
  "dataSha256": "58c67e7f7e6870b5d4b4ed7f4e6119495af8ed1dfea8179661ca03a84b1001c5",
  "main": {
    "name": "animation",
    "characterId": 248,
    "depth": 3,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 192,
    "questionFrame": 45
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 214,
      "depth": 41,
      "matrix": [
        0.67126,
        0,
        0,
        1.72153,
        1568,
        -1678
      ],
      "script": "button214_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 213,
      "depth": 39,
      "matrix": [
        0.65956,
        0,
        0,
        1.76064,
        1551,
        -670
      ],
      "script": "button213_release"
    },
    {
      "name": "AnsBtn3",
      "characterId": 214,
      "depth": 45,
      "matrix": [
        0.66768,
        0,
        0,
        1.82912,
        1565,
        319
      ],
      "script": "button214_release"
    },
    {
      "name": "AnsBtn4",
      "characterId": 214,
      "depth": 43,
      "matrix": [
        0.73701,
        0,
        0,
        1.72153,
        1670,
        1343
      ],
      "script": "button214_release"
    }
  ],
  "nmh": {
    "name": "NMHBtn",
    "characterId": 57,
    "depth": 69,
    "matrix": [
      1,
      0,
      0,
      1,
      5639,
      -3731
    ]
  },
  "helpPopup": {
    "name": "Mc_Popup",
    "characterId": 237,
    "depth": 75,
    "matrix": [
      1,
      0,
      0,
      1,
      7615,
      -3906
    ]
  },
  "feedback": [
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 92,
      "depth": 119,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        -1514
      ],
      "frameCount": 31,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 106,
      "depth": 131,
      "matrix": [
        1.0441,
        0,
        0,
        1.0441,
        -226,
        -698
      ],
      "frameCount": 29,
      "holdFrame": 23
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 119,
      "depth": 144,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        -446
      ],
      "frameCount": 28,
      "holdFrame": 20
    },
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 188,
      "depth": 167,
      "matrix": [
        1,
        0,
        0,
        1,
        -231,
        -866
      ],
      "frameCount": 28
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 147,
      "depth": 154,
      "matrix": [
        1,
        0,
        0,
        1,
        -550,
        -326
      ],
      "frameCount": 28
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 200,
      "depth": 177,
      "matrix": [
        1,
        0,
        0,
        1,
        -230,
        -328
      ],
      "frameCount": 25
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 172,
      "depth": 158,
      "matrix": [
        1,
        0,
        0,
        1,
        -240,
        -2626
      ],
      "frameCount": 27
    }
  ]
},
{
  "animationId": "shared-alg001-l03-p020",
  "sourceSha256": "6e52f85fff82da9c2a669a6ec004f1e76338010a87d77f5899ba2ca7678c9e7f",
  "sourceBytes": 408129,
  "dataSha256": "5375b02f973f120082a592e2316a66da78a84597045a28b77881e5107a860b92",
  "main": {
    "name": "animation",
    "characterId": 198,
    "depth": 3,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 239,
    "questionFrame": 48
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 187,
      "depth": 122,
      "matrix": [
        1.03633,
        0,
        0,
        1.28458,
        -6080,
        -1108
      ],
      "script": "button187_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 188,
      "depth": 124,
      "matrix": [
        1.04834,
        0,
        0,
        1.28458,
        -6051,
        212
      ],
      "script": "button188_release"
    },
    {
      "name": "AnsBtn3",
      "characterId": 187,
      "depth": 126,
      "matrix": [
        1.02625,
        0,
        0,
        1.28458,
        -6073,
        1562
      ],
      "script": "button187_release"
    },
    {
      "name": "AnsBtn4",
      "characterId": 187,
      "depth": 128,
      "matrix": [
        1.0238,
        0,
        0,
        1.28458,
        -6071,
        2904
      ],
      "script": "button187_release"
    }
  ],
  "helpMode": "source-absent",
  "nmh": null,
  "helpPopup": null,
  "feedback": [
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 172,
      "depth": 99,
      "matrix": [
        1.0441,
        0,
        0,
        1.0441,
        -227,
        -661
      ],
      "frameCount": 29,
      "holdFrame": 23
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 186,
      "depth": 112,
      "matrix": [
        1,
        0,
        0,
        1,
        -222,
        -409
      ],
      "frameCount": 28,
      "holdFrame": 20
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 158,
      "depth": 87,
      "matrix": [
        1,
        0,
        0,
        1,
        -222,
        -1477
      ],
      "frameCount": 31,
      "holdFrame": 22
    },
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 89,
      "depth": 61,
      "matrix": [
        1,
        0,
        0,
        1,
        -222,
        -1600
      ],
      "frameCount": 25
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 130,
      "depth": 82,
      "matrix": [
        1,
        0,
        0,
        1,
        -230,
        -449
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 57,
      "depth": 50,
      "matrix": [
        1,
        0,
        0,
        1,
        -232,
        191
      ],
      "frameCount": 31
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 122,
      "depth": 73,
      "matrix": [
        1,
        0,
        0,
        1,
        -222,
        391
      ],
      "frameCount": 27
    }
  ]
},
{
  "animationId": "shared-alg001-l05-p010",
  "sourceSha256": "66477610ca37af441a7ab8013bf9a308b01beb48a215195d9e31e1140a28f6e4",
  "sourceBytes": 204099,
  "dataSha256": "6c3425aaa31cd8cfc42d980cc01e70b940d9f8e1bb7caed02bd740a3711c195c",
  "main": {
    "name": "animation",
    "characterId": 213,
    "depth": 4,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 267,
    "questionFrame": 41
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 210,
      "depth": 163,
      "matrix": [
        1.03633,
        0,
        0,
        1.28458,
        -6081,
        -1096
      ],
      "script": "button210_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 211,
      "depth": 165,
      "matrix": [
        1.04834,
        0,
        0,
        1.28458,
        -6051,
        2849
      ],
      "script": "button211_release"
    },
    {
      "name": "AnsBtn3",
      "characterId": 210,
      "depth": 167,
      "matrix": [
        1.02625,
        0,
        0,
        1.28458,
        -6089,
        217
      ],
      "script": "button210_release"
    },
    {
      "name": "AnsBtn4",
      "characterId": 210,
      "depth": 169,
      "matrix": [
        1.0238,
        0,
        0,
        1.28458,
        -6071,
        1574
      ],
      "script": "button210_release"
    }
  ],
  "helpMode": "source-absent",
  "nmh": null,
  "helpPopup": null,
  "feedback": [
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 188,
      "depth": 151,
      "matrix": [
        1,
        0,
        0,
        1,
        133,
        55
      ],
      "frameCount": 29,
      "holdFrame": 20
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 158,
      "depth": 130,
      "matrix": [
        1,
        0,
        0,
        1,
        -235,
        363
      ],
      "frameCount": 28,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 173,
      "depth": 140,
      "matrix": [
        1,
        0,
        0,
        1,
        -235,
        163
      ],
      "frameCount": 28,
      "holdFrame": 21
    },
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 52,
      "depth": 44,
      "matrix": [
        1,
        0,
        0,
        1,
        -207,
        -119
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 69,
      "depth": 53,
      "matrix": [
        1,
        0,
        0,
        1,
        -257,
        -879
      ],
      "frameCount": 28
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 81,
      "depth": 63,
      "matrix": [
        1,
        0,
        0,
        1,
        4,
        -341
      ],
      "frameCount": 25
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 95,
      "depth": 73,
      "matrix": [
        1,
        0,
        0,
        1,
        -247,
        -450
      ],
      "frameCount": 32
    }
  ]
},
{
  "animationId": "shared-alg001-l05-p011",
  "sourceSha256": "2422429f6c88755c7bdb989a1d9b49fb2da03d08214b73390ccecc352632dc2a",
  "sourceBytes": 871788,
  "dataSha256": "5737f701d91c061528c58cac86996b51e20eb00dc5f5b47090a12dbd92df7a9a",
  "main": {
    "name": "animation",
    "characterId": 242,
    "depth": 4,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 325,
    "questionFrame": 43
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 232,
      "depth": 126,
      "matrix": [
        1.89723,
        0,
        0,
        1.28458,
        -5384,
        -1096
      ],
      "script": "button232_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 233,
      "depth": 128,
      "matrix": [
        1.91922,
        0,
        0,
        1.28458,
        -5329,
        2849
      ],
      "script": "button233_release"
    },
    {
      "name": "AnsBtn3",
      "characterId": 232,
      "depth": 130,
      "matrix": [
        1.87877,
        0,
        0,
        1.28458,
        -5398,
        217
      ],
      "script": "button232_release"
    },
    {
      "name": "AnsBtn4",
      "characterId": 232,
      "depth": 132,
      "matrix": [
        1.8743,
        0,
        0,
        1.28458,
        -5365,
        1574
      ],
      "script": "button232_release"
    }
  ],
  "helpMode": "source-absent",
  "nmh": null,
  "helpPopup": null,
  "feedback": [
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 182,
      "depth": 85,
      "matrix": [
        1,
        0,
        0,
        1,
        -350,
        -1500
      ],
      "frameCount": 31,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 196,
      "depth": 97,
      "matrix": [
        1.0441,
        0,
        0,
        1.0441,
        165,
        -334
      ],
      "frameCount": 29,
      "holdFrame": 23
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 210,
      "depth": 110,
      "matrix": [
        1,
        0,
        0,
        1,
        -290,
        -432
      ],
      "frameCount": 28,
      "holdFrame": 20
    },
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 53,
      "depth": 44,
      "matrix": [
        1,
        0,
        0,
        1,
        -332,
        202
      ],
      "frameCount": 31
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 85,
      "depth": 55,
      "matrix": [
        1,
        0,
        0,
        1,
        -222,
        -1589
      ],
      "frameCount": 25
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 118,
      "depth": 67,
      "matrix": [
        1,
        0,
        0,
        1,
        478,
        402
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 126,
      "depth": 76,
      "matrix": [
        1,
        0,
        0,
        1,
        -530,
        -438
      ],
      "frameCount": 27
    }
  ]
},
{
  "animationId": "shared-alg001-l05-p019",
  "sourceSha256": "2178c74d4e86c435535e4f558d704d6c76b1cef02fd83af7fbfe68bc0b442bb2",
  "sourceBytes": 198499,
  "dataSha256": "e5bcdd57c80792f5e82b6b2624f6ca72d665eeb74380f61c7b876c54d0fdde51",
  "main": {
    "name": "animation",
    "characterId": 215,
    "depth": 4,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 241,
    "questionFrame": 48
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 210,
      "depth": 163,
      "matrix": [
        2.39346,
        0,
        0,
        1.28458,
        -4981,
        -1096
      ],
      "script": "button210_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 211,
      "depth": 165,
      "matrix": [
        2.30942,
        0,
        0,
        1.28458,
        -5005,
        2849
      ],
      "script": "button211_release"
    },
    {
      "name": "AnsBtn3",
      "characterId": 210,
      "depth": 167,
      "matrix": [
        2.26074,
        0,
        0,
        1.28458,
        -5088,
        217
      ],
      "script": "button210_release"
    },
    {
      "name": "AnsBtn4",
      "characterId": 212,
      "depth": 169,
      "matrix": [
        2.25536,
        0,
        0,
        1.28458,
        -5049,
        1574
      ],
      "script": "button212_release"
    }
  ],
  "helpMode": "source-absent",
  "nmh": null,
  "helpPopup": null,
  "feedback": [
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 188,
      "depth": 151,
      "matrix": [
        1,
        0,
        0,
        1,
        133,
        -345
      ],
      "frameCount": 29,
      "holdFrame": 20
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 158,
      "depth": 130,
      "matrix": [
        1,
        0,
        0,
        1,
        -235,
        -437
      ],
      "frameCount": 28,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 173,
      "depth": 140,
      "matrix": [
        1,
        0,
        0,
        1,
        -235,
        -279
      ],
      "frameCount": 28,
      "holdFrame": 21
    },
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 52,
      "depth": 44,
      "matrix": [
        1,
        0,
        0,
        1,
        -6,
        -839
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 69,
      "depth": 53,
      "matrix": [
        1,
        0,
        0,
        1,
        -257,
        -879
      ],
      "frameCount": 28
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 81,
      "depth": 63,
      "matrix": [
        1,
        0,
        0,
        1,
        4,
        -341
      ],
      "frameCount": 25
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 95,
      "depth": 73,
      "matrix": [
        1,
        0,
        0,
        1,
        -247,
        -450
      ],
      "frameCount": 32
    }
  ]
},
{
  "animationId": "shared-alg001-l06-p020",
  "sourceSha256": "6d0df40af188c98b77a7419b89223c922200723ce106240a6d08e49891a5d25f",
  "sourceBytes": 143936,
  "dataSha256": "6eb2522c1a344e5c04fe47967b19f740aa05c8a94e643b328f27650c76b59447",
  "main": {
    "name": "animation",
    "characterId": 162,
    "depth": 3,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 172,
    "questionFrame": 58
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 159,
      "depth": 159,
      "matrix": [
        0.4538,
        0,
        0,
        1.72153,
        2739,
        -1378
      ],
      "script": "button159_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 158,
      "depth": 157,
      "matrix": [
        0.45454,
        0,
        0,
        1.76064,
        2710,
        -375
      ],
      "script": "button158_release"
    },
    {
      "name": "AnsBtn3",
      "characterId": 159,
      "depth": 163,
      "matrix": [
        0.46169,
        0,
        0,
        1.82912,
        2754,
        645
      ],
      "script": "button159_release"
    },
    {
      "name": "AnsBtn4",
      "characterId": 159,
      "depth": 161,
      "matrix": [
        0.45915,
        0,
        0,
        1.72153,
        2737,
        1673
      ],
      "script": "button159_release"
    }
  ],
  "helpMode": "source-absent",
  "nmh": null,
  "helpPopup": null,
  "feedback": [
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 65,
      "depth": 57,
      "matrix": [
        1,
        0,
        0,
        1,
        -230,
        -988
      ],
      "frameCount": 28,
      "holdFrame": 23
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 94,
      "depth": 74,
      "matrix": [
        1,
        0,
        0,
        1,
        -222,
        -409
      ],
      "frameCount": 28,
      "holdFrame": 20
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 80,
      "depth": 63,
      "matrix": [
        1,
        0,
        0,
        1,
        -222,
        -9
      ],
      "frameCount": 28,
      "holdFrame": 21
    },
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 157,
      "depth": 147,
      "matrix": [
        1,
        0,
        0,
        1,
        -232,
        -829
      ],
      "frameCount": 28
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 128,
      "depth": 123,
      "matrix": [
        1,
        0,
        0,
        1,
        -223,
        -740
      ],
      "frameCount": 33
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 108,
      "depth": 84,
      "matrix": [
        1,
        0,
        0,
        1,
        -222,
        -400
      ],
      "frameCount": 32
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 141,
      "depth": 141,
      "matrix": [
        1,
        0,
        0,
        1,
        -232,
        251
      ],
      "frameCount": 28
    }
  ]
},
{
  "animationId": "shared-dat001-l04-p011",
  "sourceSha256": "59f18f873aef8b0e19c229a02c52c65dbed938041f115ce9ffa9e5099af14443",
  "sourceBytes": 621126,
  "dataSha256": "789131e12addd99dc457abcf441c319e3c6be04b49f6f5c68f704308e12b6876",
  "main": {
    "name": "animation",
    "characterId": 217,
    "depth": 2,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 353,
    "questionFrame": 53
  },
  "answers": [
    {
      "name": "AnsBtn2",
      "characterId": 205,
      "depth": 148,
      "matrix": [
        1.6915,
        0,
        0,
        3.01747,
        4144,
        -274
      ],
      "script": "button205_release"
    },
    {
      "name": "AnsBtn4",
      "characterId": 206,
      "depth": 150,
      "matrix": [
        1.82327,
        0,
        0,
        2.30316,
        4326,
        -1372
      ],
      "script": "button206_release"
    },
    {
      "name": "AnsBtn4",
      "characterId": 206,
      "depth": 152,
      "matrix": [
        1.69798,
        0,
        0,
        2.88734,
        4134,
        895
      ],
      "script": "button206_release"
    },
    {
      "name": "AnsBtn4",
      "characterId": 206,
      "depth": 154,
      "matrix": [
        1.7706,
        0,
        0,
        2.98958,
        4264,
        2212
      ],
      "script": "button206_release"
    }
  ],
  "helpMode": "source-absent",
  "nmh": null,
  "helpPopup": null,
  "feedback": [
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 91,
      "depth": 94,
      "matrix": [
        1,
        0,
        0,
        1,
        -201,
        -106
      ],
      "frameCount": 28,
      "holdFrame": 21
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 76,
      "depth": 88,
      "matrix": [
        1,
        0,
        0,
        1,
        -201,
        -292
      ],
      "frameCount": 29,
      "holdFrame": 20
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 122,
      "depth": 105,
      "matrix": [
        1,
        0,
        0,
        1,
        -189,
        -484
      ],
      "frameCount": 28,
      "holdFrame": 22
    },
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 175,
      "depth": 119,
      "matrix": [
        1,
        0,
        0,
        1,
        -240,
        -2686
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 191,
      "depth": 128,
      "matrix": [
        1,
        0,
        0,
        1,
        -231,
        -926
      ],
      "frameCount": 28
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 150,
      "depth": 115,
      "matrix": [
        1,
        0,
        0,
        1,
        -550,
        -386
      ],
      "frameCount": 28
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 203,
      "depth": 138,
      "matrix": [
        1,
        0,
        0,
        1,
        -230,
        -388
      ],
      "frameCount": 25
    }
  ]
},
{
  "animationId": "shared-dat001-l07-p016",
  "sourceSha256": "5c5fa7c68c25d6fd89cf2ef9153d38554e69f73ad3e0d0f350215f65c68beccb",
  "sourceBytes": 162561,
  "dataSha256": "31b4c537fd4f6df9d62b66179d1b918390a7c88d39afbfcf64208b55eea1a2ba",
  "main": {
    "name": "animation",
    "characterId": 176,
    "depth": 3,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 233,
    "questionFrame": 51
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 19,
      "depth": 40,
      "matrix": [
        5.68539,
        0,
        0,
        1.52602,
        -5325,
        -1225
      ],
      "script": "button19_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 20,
      "depth": 42,
      "matrix": [
        7.34608,
        0,
        0,
        1.71211,
        -5316,
        89
      ],
      "script": "button20_release"
    }
  ],
  "helpMode": "source-absent",
  "nmh": null,
  "helpPopup": null,
  "feedback": [
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 47,
      "depth": 44,
      "matrix": [
        1,
        0,
        0,
        1,
        -403,
        -1199
      ],
      "frameCount": 31,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 65,
      "depth": 56,
      "matrix": [
        1,
        0,
        0,
        1,
        -403,
        -349
      ],
      "frameCount": 27,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 76,
      "depth": 62,
      "matrix": [
        1,
        0,
        0,
        1,
        -403,
        -149
      ],
      "frameCount": 28,
      "holdFrame": 22
    },
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 133,
      "depth": 84,
      "matrix": [
        1,
        0,
        0,
        1,
        -79,
        -1625
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 170,
      "depth": 103,
      "matrix": [
        1,
        0,
        0,
        1,
        -101,
        -916
      ],
      "frameCount": 33
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 108,
      "depth": 72,
      "matrix": [
        1,
        0,
        0,
        1,
        -60,
        -636
      ],
      "frameCount": 25
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 150,
      "depth": 93,
      "matrix": [
        1,
        0,
        0,
        1,
        -70,
        -265
      ],
      "frameCount": 28
    }
  ]
},
{
  "animationId": "shared-dat001-l07-p017",
  "sourceSha256": "938a221cc9e8b3eb63fcbfc13bb642abf43433fd2ccdc3902e1394a4ae959cfb",
  "sourceBytes": 153237,
  "dataSha256": "f506cce1fd42fccf56c277c5a3628f7dc79ee41718be3f1ac5e3b877402fbb13",
  "main": {
    "name": "animation",
    "characterId": 176,
    "depth": 3,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 217,
    "questionFrame": 54
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 19,
      "depth": 40,
      "matrix": [
        6.71016,
        0,
        0,
        1.52602,
        -5347,
        135
      ],
      "script": "button19_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 20,
      "depth": 42,
      "matrix": [
        8.24626,
        0,
        0,
        1.71211,
        -5248,
        -1529
      ],
      "script": "button20_release"
    }
  ],
  "helpMode": "source-absent",
  "nmh": null,
  "helpPopup": null,
  "feedback": [
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 47,
      "depth": 44,
      "matrix": [
        1,
        0,
        0,
        1,
        -403,
        -1199
      ],
      "frameCount": 31,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 65,
      "depth": 56,
      "matrix": [
        1,
        0,
        0,
        1,
        -403,
        -349
      ],
      "frameCount": 27,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 76,
      "depth": 62,
      "matrix": [
        1,
        0,
        0,
        1,
        -403,
        -149
      ],
      "frameCount": 28,
      "holdFrame": 22
    },
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 133,
      "depth": 84,
      "matrix": [
        1,
        0,
        0,
        1,
        -79,
        -1625
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 170,
      "depth": 103,
      "matrix": [
        1,
        0,
        0,
        1,
        -101,
        -916
      ],
      "frameCount": 33
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 108,
      "depth": 72,
      "matrix": [
        1,
        0,
        0,
        1,
        -60,
        -636
      ],
      "frameCount": 25
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 150,
      "depth": 93,
      "matrix": [
        1,
        0,
        0,
        1,
        -70,
        -265
      ],
      "frameCount": 28
    }
  ]
},
{
  "animationId": "shared-geo001-l02-p028",
  "sourceSha256": "43fc2ff52e2a09771d940acc9b29c8fe5578cf54f9ab9301d44914c68a4fe5ec",
  "sourceBytes": 494233,
  "dataSha256": "a66f2ee53f4f6b82024c14782f988b1f3068f312a064590435a6884dd5a6aa4c",
  "main": {
    "name": "animation",
    "characterId": 238,
    "depth": 3,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 279,
    "questionFrame": 38
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 222,
      "depth": 43,
      "matrix": [
        0.80963,
        0,
        0,
        1.72153,
        1780,
        -1678
      ],
      "script": "button222_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 221,
      "depth": 41,
      "matrix": [
        0.92888,
        0,
        0,
        1.76064,
        1960,
        -677
      ],
      "script": "button221_release"
    },
    {
      "name": "AnsBtn3",
      "characterId": 222,
      "depth": 47,
      "matrix": [
        0.92258,
        0,
        0,
        1.82912,
        1954,
        345
      ],
      "script": "button222_release"
    },
    {
      "name": "AnsBtn4",
      "characterId": 222,
      "depth": 45,
      "matrix": [
        0.89362,
        0,
        0,
        1.72153,
        1908,
        1343
      ],
      "script": "button222_release"
    }
  ],
  "helpMode": "source-absent",
  "nmh": null,
  "helpPopup": null,
  "feedback": [
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 82,
      "depth": 74,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        -1514
      ],
      "frameCount": 31,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 96,
      "depth": 86,
      "matrix": [
        1.0441,
        0,
        0,
        1.0441,
        -226,
        -698
      ],
      "frameCount": 29,
      "holdFrame": 23
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 109,
      "depth": 99,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        -446
      ],
      "frameCount": 28,
      "holdFrame": 20
    },
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 208,
      "depth": 141,
      "matrix": [
        1,
        0,
        0,
        1,
        -229,
        -486
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 200,
      "depth": 132,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        354
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 135,
      "depth": 109,
      "matrix": [
        1,
        0,
        0,
        1,
        -231,
        154
      ],
      "frameCount": 31
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 167,
      "depth": 120,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        -1637
      ],
      "frameCount": 25
    }
  ]
},
{
  "animationId": "shared-geo001-l02-p029",
  "sourceSha256": "fdbe86ab417a055c9ff834fb9fade0636b2f2affb1dab2187f90bb24bc58a267",
  "sourceBytes": 664457,
  "dataSha256": "75edfe06bfa68447bcb4a184b8d6776cd13401d923bc2b99605471e5ce1cd4ee",
  "main": {
    "name": "animation",
    "characterId": 241,
    "depth": 3,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 215,
    "questionFrame": 41
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 232,
      "depth": 54,
      "matrix": [
        0.54442,
        0,
        0,
        1.72153,
        1645,
        -2077
      ],
      "script": "button232_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 232,
      "depth": 56,
      "matrix": [
        0.74779,
        0,
        0,
        1.72153,
        1955,
        -1047
      ],
      "script": "button232_release"
    },
    {
      "name": "AnsBtn3",
      "characterId": 232,
      "depth": 60,
      "matrix": [
        0.91573,
        0,
        0,
        1.72153,
        2211,
        -50
      ],
      "script": "button232_release"
    },
    {
      "name": "AnsBtn4",
      "characterId": 233,
      "depth": 58,
      "matrix": [
        1.15154,
        0,
        0,
        1.72153,
        2569,
        969
      ],
      "script": "button233_release"
    }
  ],
  "helpMode": "source-absent",
  "nmh": null,
  "helpPopup": null,
  "feedback": [
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 134,
      "depth": 79,
      "matrix": [
        1,
        0,
        0,
        1,
        -209,
        -423
      ],
      "frameCount": 28,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 88,
      "depth": 62,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        -231
      ],
      "frameCount": 29,
      "holdFrame": 20
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 103,
      "depth": 68,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        -45
      ],
      "frameCount": 28,
      "holdFrame": 21
    },
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 162,
      "depth": 89,
      "matrix": [
        1,
        0,
        0,
        1,
        -550,
        -286
      ],
      "frameCount": 28
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 215,
      "depth": 112,
      "matrix": [
        1,
        0,
        0,
        1,
        -230,
        -288
      ],
      "frameCount": 25
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 203,
      "depth": 102,
      "matrix": [
        1,
        0,
        0,
        1,
        -231,
        -826
      ],
      "frameCount": 28
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 187,
      "depth": 93,
      "matrix": [
        1,
        0,
        0,
        1,
        -240,
        -2586
      ],
      "frameCount": 27
    }
  ]
},
{
  "animationId": "shared-geo001-l02-p030",
  "sourceSha256": "5713627428a1c1861f88014450e8637d79923125c09936756dcd869f46480c0d",
  "sourceBytes": 500542,
  "dataSha256": "6fc4a4ea92fc3d7aedfb7c930476c9cf47877e3c670680cc7eed9e40b87ca0f5",
  "main": {
    "name": "animation",
    "characterId": 234,
    "depth": 3,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 272,
    "questionFrame": 41
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 231,
      "depth": 48,
      "matrix": [
        0.54442,
        0,
        0,
        1.72153,
        1578,
        -2082
      ],
      "script": "button231_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 231,
      "depth": 50,
      "matrix": [
        0.85684,
        0,
        0,
        1.75087,
        2052,
        -1047
      ],
      "script": "button231_release"
    },
    {
      "name": "AnsBtn3",
      "characterId": 231,
      "depth": 54,
      "matrix": [
        0.92276,
        0,
        0,
        1.83401,
        2155,
        -32
      ],
      "script": "button231_release"
    },
    {
      "name": "AnsBtn4",
      "characterId": 232,
      "depth": 52,
      "matrix": [
        1.474,
        0,
        0,
        1.72153,
        2993,
        964
      ],
      "script": "button232_release"
    }
  ],
  "helpMode": "source-absent",
  "nmh": null,
  "helpPopup": null,
  "feedback": [
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 102,
      "depth": 68,
      "matrix": [
        1.0441,
        0,
        0,
        1.0441,
        -226,
        -718
      ],
      "frameCount": 29,
      "holdFrame": 23
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 88,
      "depth": 56,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        -1534
      ],
      "frameCount": 31,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 115,
      "depth": 81,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        -466
      ],
      "frameCount": 28,
      "holdFrame": 20
    },
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 206,
      "depth": 114,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        354
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 141,
      "depth": 91,
      "matrix": [
        1,
        0,
        0,
        1,
        -231,
        154
      ],
      "frameCount": 31
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 214,
      "depth": 123,
      "matrix": [
        1,
        0,
        0,
        1,
        -229,
        -486
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 173,
      "depth": 102,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        -1637
      ],
      "frameCount": 25
    }
  ]
},
{
  "animationId": "shared-geo001-l04-p021",
  "sourceSha256": "222051eb347783e1292ec992da347d6e2b89f5f879af8c437f52952fd1c37355",
  "sourceBytes": 414067,
  "dataSha256": "a7814037d65ac1fbb3c8efa05b2eec71d9ab4ad4fa15b8fde795d478518f5f10",
  "main": {
    "name": "animation",
    "characterId": 240,
    "depth": 4,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 173,
    "questionFrame": 30
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 223,
      "depth": 43,
      "matrix": [
        1.30948,
        0,
        0,
        1.72153,
        2540,
        -1678
      ],
      "script": "button223_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 222,
      "depth": 41,
      "matrix": [
        1.44997,
        0,
        0,
        1.76064,
        2753,
        330
      ],
      "script": "button222_release"
    },
    {
      "name": "AnsBtn3",
      "characterId": 223,
      "depth": 47,
      "matrix": [
        1.38503,
        0,
        0,
        1.82912,
        2656,
        -681
      ],
      "script": "button223_release"
    },
    {
      "name": "AnsBtn4",
      "characterId": 224,
      "depth": 45,
      "matrix": [
        1.58617,
        0,
        0,
        1.72153,
        2962,
        1343
      ],
      "script": "button224_release"
    }
  ],
  "helpMode": "source-absent",
  "nmh": null,
  "helpPopup": null,
  "feedback": [
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 83,
      "depth": 67,
      "matrix": [
        1,
        0,
        0,
        1,
        -241,
        -1514
      ],
      "frameCount": 31,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 97,
      "depth": 79,
      "matrix": [
        1.0441,
        0,
        0,
        1.0441,
        -246,
        -698
      ],
      "frameCount": 29,
      "holdFrame": 23
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 110,
      "depth": 92,
      "matrix": [
        1,
        0,
        0,
        1,
        -241,
        -446
      ],
      "frameCount": 28,
      "holdFrame": 20
    },
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 168,
      "depth": 113,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        -1657
      ],
      "frameCount": 25
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 209,
      "depth": 134,
      "matrix": [
        1,
        0,
        0,
        1,
        -229,
        -506
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 136,
      "depth": 102,
      "matrix": [
        1,
        0,
        0,
        1,
        -231,
        134
      ],
      "frameCount": 31
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 201,
      "depth": 125,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        334
      ],
      "frameCount": 27
    }
  ]
},
{
  "animationId": "shared-geo001-l04-p022",
  "sourceSha256": "58c6469e2932504901e8493ce7dc3df3a1675d818c65820fab76edff97be39bb",
  "sourceBytes": 566066,
  "dataSha256": "02a4eef89e6a3b9ced75bd88858a1a542c8804e99b3f68304d822cae978ffaa3",
  "main": {
    "name": "animation",
    "characterId": 250,
    "depth": 4,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 161,
    "questionFrame": 32
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 222,
      "depth": 43,
      "matrix": [
        1.30948,
        0,
        0,
        1.72153,
        2540,
        -1678
      ],
      "script": "button222_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 221,
      "depth": 41,
      "matrix": [
        1.49915,
        0,
        0,
        1.76064,
        2828,
        330
      ],
      "script": "button221_release"
    },
    {
      "name": "AnsBtn3",
      "characterId": 224,
      "depth": 47,
      "matrix": [
        1.46922,
        0,
        0,
        1.82912,
        2763,
        -660
      ],
      "script": "button224_release"
    },
    {
      "name": "AnsBtn4",
      "characterId": 223,
      "depth": 45,
      "matrix": [
        1.58617,
        0,
        0,
        1.72153,
        2962,
        1343
      ],
      "script": "button223_release"
    }
  ],
  "helpMode": "source-absent",
  "nmh": null,
  "helpPopup": null,
  "feedback": [
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 127,
      "depth": 83,
      "matrix": [
        1,
        0,
        0,
        1,
        -209,
        -443
      ],
      "frameCount": 28,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 81,
      "depth": 66,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        -251
      ],
      "frameCount": 29,
      "holdFrame": 20
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 96,
      "depth": 72,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        -65
      ],
      "frameCount": 28,
      "holdFrame": 21
    },
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 180,
      "depth": 97,
      "matrix": [
        1,
        0,
        0,
        1,
        -240,
        -2646
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 196,
      "depth": 106,
      "matrix": [
        1,
        0,
        0,
        1,
        -231,
        -886
      ],
      "frameCount": 28
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 155,
      "depth": 93,
      "matrix": [
        1,
        0,
        0,
        1,
        -550,
        -346
      ],
      "frameCount": 28
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 208,
      "depth": 116,
      "matrix": [
        1,
        0,
        0,
        1,
        -230,
        -348
      ],
      "frameCount": 25
    }
  ]
},
{
  "animationId": "shared-geo001-l04-p023",
  "sourceSha256": "ff21c8a7c7d4a51297cd72bbe29c12ebb70b160d118f3d0325be4ea41b780415",
  "sourceBytes": 203423,
  "dataSha256": "a2d1b4603e2af21bc1241654e3b8d5dccf00eb1db82d1ecf8a6c75b749a289ff",
  "main": {
    "name": "animation",
    "characterId": 207,
    "depth": 4,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 297,
    "questionFrame": 32
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 177,
      "depth": 43,
      "matrix": [
        1.30948,
        0,
        0,
        1.72153,
        2540,
        -1678
      ],
      "script": "button177_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 176,
      "depth": 41,
      "matrix": [
        1.49915,
        0,
        0,
        1.76064,
        2828,
        330
      ],
      "script": "button176_release"
    },
    {
      "name": "AnsBtn3",
      "characterId": 179,
      "depth": 47,
      "matrix": [
        1.46922,
        0,
        0,
        1.82912,
        2763,
        -660
      ],
      "script": "button179_release"
    },
    {
      "name": "AnsBtn4",
      "characterId": 178,
      "depth": 45,
      "matrix": [
        1.58617,
        0,
        0,
        1.72153,
        2962,
        1343
      ],
      "script": "button178_release"
    }
  ],
  "helpMode": "source-absent",
  "nmh": null,
  "helpPopup": null,
  "feedback": [
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 77,
      "depth": 66,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        -1513
      ],
      "frameCount": 31,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 91,
      "depth": 78,
      "matrix": [
        1.0441,
        0,
        0,
        1.0441,
        -226,
        -697
      ],
      "frameCount": 29,
      "holdFrame": 23
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 104,
      "depth": 91,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        -445
      ],
      "frameCount": 28,
      "holdFrame": 20
    },
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 151,
      "depth": 158,
      "matrix": [
        1,
        0,
        0,
        1,
        -231,
        234
      ],
      "frameCount": 28
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 163,
      "depth": 164,
      "matrix": [
        1,
        0,
        0,
        1,
        -230,
        -308
      ],
      "frameCount": 25
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 118,
      "depth": 101,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        -417
      ],
      "frameCount": 32
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 138,
      "depth": 140,
      "matrix": [
        1,
        0,
        0,
        1,
        -222,
        -757
      ],
      "frameCount": 33
    }
  ]
},
{
  "animationId": "shared-alg001-l01-p015",
  "sourceSha256": "63a36df323493358339537304731594ffde7c14366214de4576fcd49b543f3ec",
  "sourceBytes": 197263,
  "dataSha256": "53a291320c45e35b88e4fc87be9960413433f7664eda672c9eb6ba099b09f4ab",
  "main": {
    "name": "animation",
    "characterId": 204,
    "depth": 3,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 246,
    "questionFrame": 42
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 36,
      "depth": 56,
      "matrix": [
        0.97021,
        0,
        0,
        1.28458,
        2631,
        -287
      ],
      "script": "button36_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 37,
      "depth": 58,
      "matrix": [
        0.97809,
        0,
        0,
        1.28458,
        2637,
        1504
      ],
      "script": "button37_release"
    },
    {
      "name": "AnsBtn3",
      "characterId": 38,
      "depth": 60,
      "matrix": [
        0.97479,
        0,
        0,
        1.28458,
        2635,
        616
      ],
      "script": "button38_release"
    },
    {
      "name": "AnsBtn4",
      "characterId": 38,
      "depth": 62,
      "matrix": [
        0.99605,
        0,
        0,
        1.28458,
        2652,
        -1208
      ],
      "script": "button38_release"
    }
  ],
  "counterTiming": "source-release-preincrement-threshold2",
  "nmh": null,
  "helpPopup": null,
  "feedback": [
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 199,
      "depth": 171,
      "matrix": [
        1,
        0,
        0,
        1,
        133,
        -345
      ],
      "frameCount": 29,
      "holdFrame": 20
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 169,
      "depth": 150,
      "matrix": [
        1,
        0,
        0,
        1,
        -235,
        -437
      ],
      "frameCount": 28,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 184,
      "depth": 160,
      "matrix": [
        1,
        0,
        0,
        1,
        -247,
        -219
      ],
      "frameCount": 28,
      "holdFrame": 21
    },
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 63,
      "depth": 64,
      "matrix": [
        1,
        0,
        0,
        1,
        -4926,
        -2639
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 80,
      "depth": 73,
      "matrix": [
        1,
        0,
        0,
        1,
        -257,
        -879
      ],
      "frameCount": 28
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 92,
      "depth": 83,
      "matrix": [
        1,
        0,
        0,
        1,
        -1756,
        -341
      ],
      "frameCount": 25
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 106,
      "depth": 93,
      "matrix": [
        1,
        0,
        0,
        1,
        -247,
        -450
      ],
      "frameCount": 32
    }
  ],
  "helpMode": "source-absent"
},
{
  "animationId": "shared-dat001-l02-p021",
  "sourceSha256": "5650af581a34f499d33b94937a3bc70b934a7c546d188d6c966f632f455c7453",
  "sourceBytes": 396121,
  "dataSha256": "524d6dbdf9074d28f2bc9fe2334aa09fe4a3f3ba99701c8ecc5c81a47d1f5911",
  "main": {
    "name": "animation",
    "characterId": 263,
    "depth": 1,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 146,
    "questionFrame": 58
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 91,
      "depth": 236,
      "matrix": [
        1.06117,
        0,
        0,
        0.91068,
        -4444,
        -438
      ],
      "script": "button91_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 92,
      "depth": 242,
      "matrix": [
        1.08151,
        0,
        0,
        0.91068,
        3679,
        -425
      ],
      "script": "button92_release"
    },
    {
      "name": "AnsBtn4",
      "characterId": 92,
      "depth": 238,
      "matrix": [
        1.06117,
        0,
        0,
        0.91068,
        -4452,
        2594
      ],
      "script": "button92_release"
    },
    {
      "name": "AnsBtn5",
      "characterId": 92,
      "depth": 240,
      "matrix": [
        1.08151,
        0,
        0,
        0.91068,
        3679,
        2630
      ],
      "script": "button92_release"
    }
  ],
  "counterTiming": "source-release-preincrement-threshold2",
  "nmh": null,
  "helpPopup": null,
  "feedback": [
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 163,
      "depth": 261,
      "matrix": [
        1,
        0,
        0,
        1,
        -229,
        -453
      ],
      "frameCount": 28,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 117,
      "depth": 244,
      "matrix": [
        1,
        0,
        0,
        1,
        -241,
        -261
      ],
      "frameCount": 29,
      "holdFrame": 20
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 132,
      "depth": 250,
      "matrix": [
        1,
        0,
        0,
        1,
        -241,
        -75
      ],
      "frameCount": 28,
      "holdFrame": 21
    },
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 232,
      "depth": 284,
      "matrix": [
        1,
        0,
        0,
        1,
        -251,
        -896
      ],
      "frameCount": 28
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 191,
      "depth": 271,
      "matrix": [
        1,
        0,
        0,
        1,
        -570,
        -356
      ],
      "frameCount": 28
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 244,
      "depth": 294,
      "matrix": [
        1,
        0,
        0,
        1,
        -250,
        -358
      ],
      "frameCount": 25
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 216,
      "depth": 275,
      "matrix": [
        1,
        0,
        0,
        1,
        -260,
        -2656
      ],
      "frameCount": 27
    }
  ],
  "helpMode": "source-absent"
},
{
  "animationId": "shared-dat001-l07-p013",
  "sourceSha256": "412de4d690f7bd7432245cd06f44d53d307e081beed2fff79cd8a193a0f66349",
  "sourceBytes": 231684,
  "dataSha256": "d0c5d5f1daf18bd61ca765f4c93f8af3aa01bd747142995def77b61553c6ee5f",
  "main": {
    "name": "animation",
    "characterId": 195,
    "depth": 3,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 404,
    "questionFrame": 44
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 25,
      "depth": 76,
      "matrix": [
        3.0307,
        0,
        0,
        1.71211,
        -5583,
        -1512
      ],
      "script": "button25_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 24,
      "depth": 74,
      "matrix": [
        3.0307,
        0,
        0,
        1.52602,
        -5629,
        141
      ],
      "script": "button24_release"
    }
  ],
  "counterTiming": "source-release-preincrement-threshold2",
  "nmh": null,
  "helpPopup": null,
  "feedback": [
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 52,
      "depth": 78,
      "matrix": [
        1,
        0,
        0,
        1,
        -403,
        -1199
      ],
      "frameCount": 31,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 70,
      "depth": 90,
      "matrix": [
        1,
        0,
        0,
        1,
        -403,
        -349
      ],
      "frameCount": 27,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 81,
      "depth": 96,
      "matrix": [
        1,
        0,
        0,
        1,
        -403,
        -149
      ],
      "frameCount": 28,
      "holdFrame": 22
    },
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 138,
      "depth": 118,
      "matrix": [
        1,
        0,
        0,
        1,
        -79,
        -1625
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 175,
      "depth": 137,
      "matrix": [
        1,
        0,
        0,
        1,
        -101,
        -916
      ],
      "frameCount": 33
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 113,
      "depth": 106,
      "matrix": [
        1,
        0,
        0,
        1,
        -60,
        -636
      ],
      "frameCount": 25
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 155,
      "depth": 127,
      "matrix": [
        1,
        0,
        0,
        1,
        -70,
        -265
      ],
      "frameCount": 28
    }
  ],
  "helpMode": "source-absent"
},
{
  "animationId": "shared-nms002-l07-p039",
  "sourceSha256": "734f121a6c3c16b464929e527a1530203267d43069634e21d8dafef50be88aef",
  "sourceBytes": 934355,
  "dataSha256": "5635f1474618cf2b31e81454a860ca581d529c4dd1c5fcdb8677efa80d93558b",
  "main": {
    "name": "animation",
    "characterId": 345,
    "depth": 3,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 566,
    "questionFrame": 50
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 81,
      "depth": 40,
      "matrix": [
        2.53418,
        0,
        0,
        1.23729,
        -3326,
        -1080
      ],
      "script": "button81_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 82,
      "depth": 42,
      "matrix": [
        2.38245,
        0,
        0,
        1.11299,
        -3261,
        -1921
      ],
      "script": "button82_release"
    },
    {
      "name": "AnsBtn3",
      "characterId": 82,
      "depth": 44,
      "matrix": [
        2.56966,
        0,
        0,
        1.11299,
        -3327,
        -2800
      ],
      "script": "button82_release"
    },
    {
      "name": "AnsBtn4",
      "characterId": 82,
      "depth": 46,
      "matrix": [
        2.49643,
        0,
        0,
        1.11299,
        -3281,
        -253
      ],
      "script": "button82_release"
    }
  ],
  "counterTiming": "source-release-preincrement-threshold2",
  "nmh": {
    "name": "NMHBtn",
    "characterId": 69,
    "depth": 48,
    "matrix": [
      1,
      0,
      0,
      1,
      2610,
      -3472
    ]
  },
  "helpPopup": {
    "name": "Mc_PopUp",
    "characterId": 120,
    "depth": 54,
    "matrix": [
      1,
      0,
      0,
      1,
      7533,
      -1841
    ]
  },
  "feedback": [
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 264,
      "depth": 155,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        -1534
      ],
      "frameCount": 30,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 275,
      "depth": 167,
      "matrix": [
        1.0441,
        0,
        0,
        1.0441,
        -226,
        -518
      ],
      "frameCount": 30,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 286,
      "depth": 180,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        -466
      ],
      "frameCount": 30,
      "holdFrame": 22
    },
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 211,
      "depth": 137,
      "matrix": [
        1,
        0,
        0,
        1,
        -241,
        354
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 146,
      "depth": 114,
      "matrix": [
        1,
        0,
        0,
        1,
        -251,
        154
      ],
      "frameCount": 31
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 247,
      "depth": 151,
      "matrix": [
        1,
        0,
        0,
        1,
        -570,
        -326
      ],
      "frameCount": 28
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 219,
      "depth": 146,
      "matrix": [
        1,
        0,
        0,
        1,
        -249,
        -486
      ],
      "frameCount": 27
    }
  ]
},
{
  "animationId": "shared-nms002-l08-p012",
  "sourceSha256": "bee2c80287adf586f35b3a7d8c020de4a41b66aae4767488f7fa9dafffa4dba2",
  "sourceBytes": 140169,
  "dataSha256": "3685f55ecd6cc22c9d85f0d25135d510daa2103fb151c05b3cb4adcaf1882e50",
  "counterTiming": "source-no-counter-repeat",
  "helpMode": "source-absent",
  "main": {
    "name": "animation",
    "characterId": 193,
    "depth": 4,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 81,
    "questionFrame": 38
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 16,
      "depth": 11,
      "matrix": [
        0.99559,
        0,
        0,
        0.57751,
        765,
        59
      ],
      "script": "button16_release"
    },
    {
      "name": "AnsBtn3",
      "characterId": 17,
      "depth": 13,
      "matrix": [
        2.9489,
        0,
        0,
        0.79639,
        0,
        437
      ],
      "script": "button17_release"
    }
  ],
  "nmh": null,
  "helpPopup": null,
  "feedback": [
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 157,
      "depth": 67,
      "matrix": [
        1,
        0,
        0,
        1,
        -231,
        -339
      ],
      "frameCount": 25
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 171,
      "depth": 77,
      "matrix": [
        1,
        0,
        0,
        1,
        -222,
        -448
      ],
      "frameCount": 32
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 192,
      "depth": 116,
      "matrix": [
        1,
        0,
        0,
        1,
        -223,
        -788
      ],
      "frameCount": 33
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 145,
      "depth": 57,
      "matrix": [
        1,
        0,
        0,
        1,
        -232,
        -877
      ],
      "frameCount": 28
    },
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 73,
      "depth": 26,
      "matrix": [
        1,
        0,
        0,
        1,
        -209,
        -434
      ],
      "frameCount": 30,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 103,
      "depth": 42,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        -242
      ],
      "frameCount": 30,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 43,
      "depth": 15,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        -56
      ],
      "frameCount": 30,
      "holdFrame": 22
    }
  ]
},
{
  "animationId": "shared-nms002-l09-p008",
  "sourceSha256": "8e70f6304df024cac3160ae65ca7d3885ed4cdbbe39751a365ea526c1826e4c6",
  "sourceBytes": 842855,
  "dataSha256": "1e1b9877740ec6e37e1bb55db464ab89cf4be23e402f1a845f5053ef2e1da6c8",
  "counterTiming": "source-no-counter-repeat",
  "helpMode": "source-absent",
  "main": {
    "name": "animation",
    "characterId": 226,
    "depth": 3,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5066
    ],
    "frameCount": 239,
    "questionFrame": 37
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 15,
      "depth": 11,
      "matrix": [
        8.31239,
        0,
        0,
        0.52168,
        -2333,
        -479
      ],
      "script": "button15_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 16,
      "depth": 13,
      "matrix": [
        14.60973,
        0,
        0,
        0.49275,
        -2318,
        1070
      ],
      "script": "button16_release"
    }
  ],
  "nmh": null,
  "helpPopup": null,
  "feedback": [
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 104,
      "depth": 55,
      "matrix": [
        1,
        0,
        0,
        1,
        -231,
        754
      ],
      "frameCount": 31
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 169,
      "depth": 78,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        954
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 205,
      "depth": 92,
      "matrix": [
        1,
        0,
        0,
        1,
        -550,
        274
      ],
      "frameCount": 28
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 177,
      "depth": 87,
      "matrix": [
        1,
        0,
        0,
        1,
        -229,
        114
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 44,
      "depth": 15,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        -954
      ],
      "frameCount": 30,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 55,
      "depth": 27,
      "matrix": [
        1.0441,
        0,
        0,
        1.0441,
        -226,
        62
      ],
      "frameCount": 30,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 66,
      "depth": 40,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        114
      ],
      "frameCount": 30,
      "holdFrame": 22
    }
  ]
},
{
  "animationId": "shared-nms002-l05-p006",
  "sourceSha256": "d568aeb00b9ea238f039307e04ccc288aad84877170d53a3f17aca333c4d3198",
  "sourceBytes": 128736,
  "dataSha256": "b54102f99523a9c133edcbb4cbfcfaeed877157c891d486588fefcc531a2f43e",
  "counterTiming": "source-no-counter-repeat",
  "helpMode": "source-absent",
  "main": {
    "name": "animation",
    "characterId": 191,
    "depth": 3,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 78,
    "questionFrame": 40
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 17,
      "depth": 13,
      "matrix": [
        1.44057,
        0,
        0,
        0.6964,
        -714,
        561
      ],
      "script": "button17_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 18,
      "depth": 15,
      "matrix": [
        1.62769,
        0,
        0,
        0.71454,
        303,
        -378
      ],
      "script": "button18_release"
    },
    {
      "name": "AnsBtn3",
      "characterId": 19,
      "depth": 17,
      "matrix": [
        2.70193,
        0,
        0,
        0.69287,
        291,
        560
      ],
      "script": "button19_release"
    }
  ],
  "nmh": null,
  "helpPopup": null,
  "feedback": [
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 126,
      "depth": 58,
      "matrix": [
        1,
        0,
        0,
        1,
        -5369,
        -2369
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 143,
      "depth": 67,
      "matrix": [
        1,
        0,
        0,
        1,
        -700,
        -609
      ],
      "frameCount": 28
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 155,
      "depth": 77,
      "matrix": [
        1,
        0,
        0,
        1,
        -2199,
        -71
      ],
      "frameCount": 25
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 169,
      "depth": 87,
      "matrix": [
        1,
        0,
        0,
        1,
        -690,
        -180
      ],
      "frameCount": 32
    },
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 85,
      "depth": 40,
      "matrix": [
        1,
        0,
        0,
        1,
        -280,
        37
      ],
      "frameCount": 30,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 61,
      "depth": 19,
      "matrix": [
        1,
        0,
        0,
        1,
        -348,
        -315
      ],
      "frameCount": 28,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 73,
      "depth": 29,
      "matrix": [
        1,
        0,
        0,
        1,
        -620,
        303
      ],
      "frameCount": 29,
      "holdFrame": 22
    }
  ]
},
{
  "animationId": "shared-nms002-l05-p007",
  "sourceSha256": "12a4919062b7f8e9cf35a503619d29e68840a6863cb8937ace0de8dcc1659642",
  "sourceBytes": 129614,
  "dataSha256": "5d5e4e841acb6816415b64ff0c078dcbc501986155088f8c010140bc6c89c888",
  "counterTiming": "source-no-counter-repeat",
  "helpMode": "source-absent",
  "main": {
    "name": "animation",
    "characterId": 193,
    "depth": 3,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 81,
    "questionFrame": 40
  },
  "answers": [
    {
      "name": "AnsBtn3",
      "characterId": 18,
      "depth": 13,
      "matrix": [
        2.17476,
        0,
        0,
        0.6964,
        306,
        561
      ],
      "script": "button18_release"
    },
    {
      "name": "AnsBtn1",
      "characterId": 19,
      "depth": 15,
      "matrix": [
        1.62769,
        0,
        0,
        0.71454,
        303,
        -378
      ],
      "script": "button19_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 20,
      "depth": 17,
      "matrix": [
        1.89172,
        0,
        0,
        0.69287,
        -729,
        560
      ],
      "script": "button20_release"
    }
  ],
  "nmh": null,
  "helpPopup": null,
  "feedback": [
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 128,
      "depth": 58,
      "matrix": [
        1,
        0,
        0,
        1,
        -5369,
        -2369
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 145,
      "depth": 67,
      "matrix": [
        1,
        0,
        0,
        1,
        -700,
        -609
      ],
      "frameCount": 28
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 157,
      "depth": 77,
      "matrix": [
        1,
        0,
        0,
        1,
        -2199,
        -71
      ],
      "frameCount": 25
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 171,
      "depth": 87,
      "matrix": [
        1,
        0,
        0,
        1,
        -690,
        -180
      ],
      "frameCount": 32
    },
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 86,
      "depth": 40,
      "matrix": [
        1,
        0,
        0,
        1,
        -280,
        37
      ],
      "frameCount": 30,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 62,
      "depth": 19,
      "matrix": [
        1,
        0,
        0,
        1,
        -348,
        -315
      ],
      "frameCount": 28,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 74,
      "depth": 29,
      "matrix": [
        1,
        0,
        0,
        1,
        -620,
        303
      ],
      "frameCount": 29,
      "holdFrame": 22
    }
  ]
},
{
  "animationId": "shared-nms002-l05-p008",
  "sourceSha256": "7efbcb907985a81eeefc18fea5a4ddf5755226d2f3ffbc4de6fb1bfe467de717",
  "sourceBytes": 133235,
  "dataSha256": "af3ba931dd43d1afb4f4b922173c5dab0f0afcf9005df014f7aad9f66a57f394",
  "counterTiming": "source-no-counter-repeat",
  "helpMode": "source-absent",
  "main": {
    "name": "animation",
    "characterId": 193,
    "depth": 3,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 89,
    "questionFrame": 40
  },
  "answers": [
    {
      "name": "AnsBtn3",
      "characterId": 18,
      "depth": 13,
      "matrix": [
        2.1709,
        0,
        0,
        0.73338,
        286,
        581
      ],
      "script": "button18_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 19,
      "depth": 15,
      "matrix": [
        1.72684,
        0,
        0,
        0.75105,
        -717,
        582
      ],
      "script": "button19_release"
    },
    {
      "name": "AnsBtn1",
      "characterId": 20,
      "depth": 17,
      "matrix": [
        2.12404,
        0,
        0,
        0.72942,
        311,
        -360
      ],
      "script": "button20_release"
    }
  ],
  "nmh": null,
  "helpPopup": null,
  "feedback": [
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 128,
      "depth": 58,
      "matrix": [
        1,
        0,
        0,
        1,
        -5369,
        -2369
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 145,
      "depth": 67,
      "matrix": [
        1,
        0,
        0,
        1,
        -700,
        -609
      ],
      "frameCount": 28
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 157,
      "depth": 77,
      "matrix": [
        1,
        0,
        0,
        1,
        -2199,
        -71
      ],
      "frameCount": 25
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 171,
      "depth": 87,
      "matrix": [
        1,
        0,
        0,
        1,
        -690,
        -180
      ],
      "frameCount": 32
    },
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 86,
      "depth": 40,
      "matrix": [
        1,
        0,
        0,
        1,
        -280,
        37
      ],
      "frameCount": 30,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 62,
      "depth": 19,
      "matrix": [
        1,
        0,
        0,
        1,
        -348,
        -315
      ],
      "frameCount": 28,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 74,
      "depth": 29,
      "matrix": [
        1,
        0,
        0,
        1,
        -620,
        303
      ],
      "frameCount": 29,
      "holdFrame": 22
    }
  ]
},
{
  "animationId": "shared-nms002-l05-p012",
  "sourceSha256": "2196c1c83ca9b3d417482872a4222bd07b079a6082b8f61f01411752fc001ad2",
  "sourceBytes": 131479,
  "dataSha256": "7df3ae7eabd486cb91647f7bbede676812d1d7e6236cc25e3a1b186f93b24481",
  "counterTiming": "source-no-counter-repeat",
  "helpMode": "source-absent",
  "main": {
    "name": "animation",
    "characterId": 192,
    "depth": 3,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 81,
    "questionFrame": 46
  },
  "answers": [
    {
      "name": "AnsBtn2",
      "characterId": 18,
      "depth": 12,
      "matrix": [
        1.50366,
        0,
        0,
        0.66006,
        -74,
        701
      ],
      "script": "button18_release"
    },
    {
      "name": "AnsBtn1",
      "characterId": 19,
      "depth": 14,
      "matrix": [
        1.9798,
        0,
        0,
        0.72955,
        -69,
        -240
      ],
      "script": "button19_release"
    }
  ],
  "nmh": null,
  "helpPopup": null,
  "feedback": [
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 127,
      "depth": 55,
      "matrix": [
        1,
        0,
        0,
        1,
        -5369,
        -2369
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 144,
      "depth": 64,
      "matrix": [
        1,
        0,
        0,
        1,
        -700,
        -609
      ],
      "frameCount": 28
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 156,
      "depth": 74,
      "matrix": [
        1,
        0,
        0,
        1,
        -2199,
        -71
      ],
      "frameCount": 25
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 170,
      "depth": 84,
      "matrix": [
        1,
        0,
        0,
        1,
        -690,
        -180
      ],
      "frameCount": 32
    },
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 85,
      "depth": 37,
      "matrix": [
        1,
        0,
        0,
        1,
        -280,
        37
      ],
      "frameCount": 30,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 61,
      "depth": 16,
      "matrix": [
        1,
        0,
        0,
        1,
        -348,
        -315
      ],
      "frameCount": 28,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 73,
      "depth": 26,
      "matrix": [
        1,
        0,
        0,
        1,
        -620,
        303
      ],
      "frameCount": 29,
      "holdFrame": 22
    }
  ]
},
{
  "animationId": "shared-nms002-l08-p009",
  "sourceSha256": "4151fb68034ad01750406d6ea7888cd414d6de4aa4b287e78eb0333b7dab8ecd",
  "sourceBytes": 788667,
  "dataSha256": "2f1ca2d136f8247fc8f029c7ee02a5f6bcf28b3f2f4dcaee0eaf3524ae2fb481",
  "counterTiming": "source-release-preincrement-repeat",
  "helpMode": "source-absent",
  "main": {
    "name": "animation",
    "characterId": 207,
    "depth": 4,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 83,
    "questionFrame": 39
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 16,
      "depth": 11,
      "matrix": [
        1.31174,
        0,
        0,
        0.70714,
        -80,
        497
      ],
      "script": "button16_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 17,
      "depth": 13,
      "matrix": [
        1.28246,
        0,
        0,
        0.56615,
        436,
        125
      ],
      "script": "button17_release"
    }
  ],
  "nmh": null,
  "helpPopup": null,
  "feedback": [
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 79,
      "depth": 49,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        -242
      ],
      "frameCount": 30,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 67,
      "depth": 40,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        -456
      ],
      "frameCount": 30,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 56,
      "depth": 27,
      "matrix": [
        1.0441,
        0,
        0,
        1.0441,
        -226,
        -508
      ],
      "frameCount": 30,
      "holdFrame": 22
    },
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 170,
      "depth": 78,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        364
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 105,
      "depth": 55,
      "matrix": [
        1,
        0,
        0,
        1,
        -231,
        164
      ],
      "frameCount": 31
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 178,
      "depth": 87,
      "matrix": [
        1,
        0,
        0,
        1,
        -229,
        -476
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 206,
      "depth": 92,
      "matrix": [
        1,
        0,
        0,
        1,
        -550,
        -316
      ],
      "frameCount": 28
    }
  ]
},
{
  "animationId": "shared-nms002-l08-p010",
  "sourceSha256": "f0addb42662bc30808eb3f457f826b71d865f204295fc42c57bb0e4cb9156edd",
  "sourceBytes": 139838,
  "dataSha256": "c2a305831f92a30d5c6cbf84b3f1214cf4761265b9272aa6ad6e0486dcc1cf45",
  "counterTiming": "source-release-preincrement-repeat",
  "helpMode": "source-absent",
  "main": {
    "name": "animation",
    "characterId": 193,
    "depth": 4,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 79,
    "questionFrame": 37
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 16,
      "depth": 11,
      "matrix": [
        2.22476,
        0,
        0,
        0.76036,
        5,
        432
      ],
      "script": "button16_release"
    },
    {
      "name": "AnsBtn3",
      "characterId": 17,
      "depth": 13,
      "matrix": [
        1.28246,
        0,
        0,
        0.56615,
        756,
        45
      ],
      "script": "button17_release"
    }
  ],
  "nmh": null,
  "helpPopup": null,
  "feedback": [
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 73,
      "depth": 26,
      "matrix": [
        1,
        0,
        0,
        1,
        -209,
        -434
      ],
      "frameCount": 30,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 103,
      "depth": 42,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        -242
      ],
      "frameCount": 30,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 43,
      "depth": 15,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        -56
      ],
      "frameCount": 30,
      "holdFrame": 22
    },
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 157,
      "depth": 67,
      "matrix": [
        1,
        0,
        0,
        1,
        -231,
        -339
      ],
      "frameCount": 25
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 171,
      "depth": 77,
      "matrix": [
        1,
        0,
        0,
        1,
        -222,
        -448
      ],
      "frameCount": 32
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 192,
      "depth": 116,
      "matrix": [
        1,
        0,
        0,
        1,
        -223,
        -788
      ],
      "frameCount": 33
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 145,
      "depth": 57,
      "matrix": [
        1,
        0,
        0,
        1,
        -232,
        -877
      ],
      "frameCount": 28
    }
  ]
},
{
  "animationId": "shared-nms002-l03-p009",
  "sourceSha256": "7d4109cb2f7abb1d46aa59c9393713d257289cfd2a2c6791a8590c29ae29eb97",
  "sourceBytes": 729843,
  "dataSha256": "754189f9cc8fd7d37dd2177cc2de15fb91dca3043157d56a12e5e50ab19a1ac9",
  "counterTiming": "source-no-counter-repeat",
  "helpMode": "source-absent",
  "main": {
    "name": "animation",
    "characterId": 192,
    "depth": 3,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 91,
    "questionFrame": 42
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 17,
      "depth": 12,
      "matrix": [
        1.50366,
        0,
        0,
        0.66006,
        -74,
        -199
      ],
      "script": "button17_release"
    },
    {
      "name": "AnsBtn3",
      "characterId": 18,
      "depth": 14,
      "matrix": [
        1.9798,
        0,
        0,
        0.72955,
        -89,
        740
      ],
      "script": "button18_release"
    }
  ],
  "nmh": null,
  "helpPopup": null,
  "feedback": [
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 129,
      "depth": 50,
      "matrix": [
        1,
        0,
        0,
        1,
        -125,
        -655
      ],
      "frameCount": 25
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 137,
      "depth": 62,
      "matrix": [
        1,
        0,
        0,
        1,
        -133,
        496
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 151,
      "depth": 67,
      "matrix": [
        1,
        0,
        0,
        1,
        875,
        -155
      ],
      "frameCount": 32
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 164,
      "depth": 106,
      "matrix": [
        1,
        0,
        0,
        1,
        -575,
        1196
      ],
      "frameCount": 28
    },
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 97,
      "depth": 38,
      "matrix": [
        1,
        0,
        0,
        1,
        70,
        -1740
      ],
      "frameCount": 31,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 65,
      "depth": 26,
      "matrix": [
        1,
        0,
        0,
        1,
        65,
        -1422
      ],
      "frameCount": 28,
      "holdFrame": 23
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 43,
      "depth": 16,
      "matrix": [
        1,
        0,
        0,
        1,
        73,
        -643
      ],
      "frameCount": 28,
      "holdFrame": 20
    }
  ]
},
{
  "animationId": "shared-nms002-l04-p007",
  "sourceSha256": "6ee8e2ba4f094359e56d6003bcbddb013e199c6449fbab75e07bd7d8afa188c8",
  "sourceBytes": 729900,
  "dataSha256": "ab2a63e31d69516f7b0fd651e44ce98296507807208c558a5377cefdc6046609",
  "counterTiming": "source-no-counter-repeat",
  "helpMode": "source-absent",
  "main": {
    "name": "animation",
    "characterId": 194,
    "depth": 3,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 84,
    "questionFrame": 38
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 19,
      "depth": 11,
      "matrix": [
        1,
        0,
        0,
        1,
        11,
        -116
      ],
      "script": "button19_release"
    },
    {
      "name": "AnsBtn2",
      "characterId": 20,
      "depth": 13,
      "matrix": [
        1,
        0,
        0,
        1,
        11,
        1044
      ],
      "script": "button20_release"
    }
  ],
  "nmh": null,
  "helpPopup": null,
  "feedback": [
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 130,
      "depth": 49,
      "matrix": [
        1,
        0,
        0,
        1,
        -125,
        -655
      ],
      "frameCount": 25
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 138,
      "depth": 61,
      "matrix": [
        1,
        0,
        0,
        1,
        -133,
        496
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 152,
      "depth": 66,
      "matrix": [
        1,
        0,
        0,
        1,
        875,
        -155
      ],
      "frameCount": 32
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 165,
      "depth": 105,
      "matrix": [
        1,
        0,
        0,
        1,
        -575,
        1196
      ],
      "frameCount": 28
    },
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 98,
      "depth": 37,
      "matrix": [
        1,
        0,
        0,
        1,
        70,
        -1740
      ],
      "frameCount": 31,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 66,
      "depth": 25,
      "matrix": [
        1,
        0,
        0,
        1,
        65,
        -1422
      ],
      "frameCount": 28,
      "holdFrame": 23
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 45,
      "depth": 15,
      "matrix": [
        1,
        0,
        0,
        1,
        73,
        -643
      ],
      "frameCount": 28,
      "holdFrame": 20
    }
  ]
},
{
  "animationId": "shared-nms002-l09-p016",
  "sourceSha256": "da39c3264cdf7aa5e8817177c09b2986617274d0562c1ee97ef23d3d4f202058",
  "sourceBytes": 142983,
  "dataSha256": "ceb778ed0bc1d115eb15dfa19ca78b7abc83474953bad43c298cabedb968c493",
  "counterTiming": "source-no-counter-repeat",
  "helpMode": "source-absent",
  "main": {
    "name": "animation",
    "characterId": 196,
    "depth": 4,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      5666
    ],
    "frameCount": 93,
    "questionFrame": 51
  },
  "answers": [
    {
      "name": "AnsBtn1",
      "characterId": 19,
      "depth": 13,
      "matrix": [
        1.6882,
        0,
        0,
        0.8145,
        -2013,
        261
      ],
      "script": "button19_release"
    },
    {
      "name": "AnsBtn3",
      "characterId": 20,
      "depth": 15,
      "matrix": [
        2.1778,
        0,
        0,
        0.82002,
        -39,
        280
      ],
      "script": "button20_release"
    },
    {
      "name": "AnsBtn1",
      "characterId": 19,
      "depth": 17,
      "matrix": [
        1.6882,
        0,
        0,
        0.8145,
        1936,
        271
      ],
      "script": "button19_release"
    }
  ],
  "nmh": null,
  "helpPopup": null,
  "feedback": [
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 131,
      "depth": 52,
      "matrix": [
        1,
        0,
        0,
        1,
        -260,
        -2026
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 148,
      "depth": 61,
      "matrix": [
        1,
        0,
        0,
        1,
        -251,
        -266
      ],
      "frameCount": 28
    },
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 195,
      "depth": 120,
      "matrix": [
        1,
        0,
        0,
        1,
        -242,
        -177
      ],
      "frameCount": 33
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 174,
      "depth": 81,
      "matrix": [
        1,
        0,
        0,
        1,
        -241,
        163
      ],
      "frameCount": 32
    },
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 76,
      "depth": 30,
      "matrix": [
        1,
        0,
        0,
        1,
        -209,
        156
      ],
      "frameCount": 30,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 94,
      "depth": 40,
      "matrix": [
        1,
        0,
        0,
        1,
        -229,
        -445
      ],
      "frameCount": 29,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 106,
      "depth": 46,
      "matrix": [
        1,
        0,
        0,
        1,
        -221,
        348
      ],
      "frameCount": 30,
      "holdFrame": 22
    }
  ]
},
{
  "animationId": "shared-alg001-l06-p033",
  "sourceSha256": "fb11fd842f3f0948cf5b00bf3b7b63bde86f0af9bf41bb2f9e3a762a1daad071",
  "sourceBytes": 472620,
  "dataSha256": "2044347820bf5237cf150a255e600b709c832833ea68978a0ad21615f15ebf7a",
  "main": {
    "name": "animation",
    "characterId": 190,
    "depth": 3,
    "matrix": [
      1,
      0,
      0,
      1,
      8248,
      6266
    ],
    "frameCount": 385,
    "questionFrame": 52
  },
  "answers": [
    {
      "name": "AnsBtn2",
      "characterId": 19,
      "depth": 40,
      "matrix": [
        3.90488,
        0,
        0,
        1.1935,
        -2999,
        -782
      ],
      "script": "button19_release"
    },
    {
      "name": "AnsBtn1",
      "characterId": 20,
      "depth": 42,
      "matrix": [
        4.11101,
        0,
        0,
        1.2466,
        -2894,
        -1666
      ],
      "script": "button20_release"
    },
    {
      "name": "AnsBtn3",
      "characterId": 19,
      "depth": 44,
      "matrix": [
        3.90488,
        0,
        0,
        1.1935,
        -2995,
        164
      ],
      "script": "button19_release"
    },
    {
      "name": "AnsBtn4",
      "characterId": 19,
      "depth": 46,
      "matrix": [
        3.90488,
        0,
        0,
        1.1935,
        -3041,
        1030
      ],
      "script": "button19_release"
    }
  ],
  "counterTiming": "source-release-preincrement-threshold2",
  "nmh": null,
  "helpPopup": null,
  "feedback": [
    {
      "name": "Mc_Right_Feed3",
      "kind": "right",
      "characterId": 46,
      "depth": 48,
      "matrix": [
        1,
        0,
        0,
        1,
        -232,
        191
      ],
      "frameCount": 31
    },
    {
      "name": "Mc_Right_Feed1",
      "kind": "right",
      "characterId": 78,
      "depth": 59,
      "matrix": [
        1,
        0,
        0,
        1,
        -222,
        -1600
      ],
      "frameCount": 25
    },
    {
      "name": "Mc_Right_Feed4",
      "kind": "right",
      "characterId": 111,
      "depth": 71,
      "matrix": [
        1,
        0,
        0,
        1,
        -222,
        391
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Right_Feed2",
      "kind": "right",
      "characterId": 119,
      "depth": 80,
      "matrix": [
        1,
        0,
        0,
        1,
        -230,
        -449
      ],
      "frameCount": 27
    },
    {
      "name": "Mc_Wrong_Feed1",
      "kind": "wrong",
      "characterId": 147,
      "depth": 85,
      "matrix": [
        1,
        0,
        0,
        1,
        -222,
        -1477
      ],
      "frameCount": 31,
      "holdFrame": 22
    },
    {
      "name": "Mc_Wrong_Feed2",
      "kind": "wrong",
      "characterId": 161,
      "depth": 97,
      "matrix": [
        1.0441,
        0,
        0,
        1.0441,
        -227,
        -661
      ],
      "frameCount": 29,
      "holdFrame": 23
    },
    {
      "name": "Mc_Wrong_Feed3",
      "kind": "wrong",
      "characterId": 175,
      "depth": 110,
      "matrix": [
        1,
        0,
        0,
        1,
        -222,
        -409
      ],
      "frameCount": 28,
      "holdFrame": 20
    }
  ],
  "helpMode": "source-absent"
},
  // L5TI02: right feedback plays the main clip when all five drops are solved.
  {
    animationId: "shared-dat001-l05-p040",
    sourceSha256: "0945d41f55d2c0746ccd4e7d820983f3eea2c49bf9c54e1f6174f5ee33d420f6",
    sourceBytes: 984792,
    dataSha256: "3699c83ae57717be4ca0df8d55a95f98def044da9a4a49d3975469ef16426252",
    main: {"name":"animation","characterId":315,"depth":2,"matrix":[1,0,0,1,8248,5666],"frameCount":254,"questionFrame":238},
    answers: [],
    helpMode: "source-absent",
    nmh: null,
    helpPopup: null,
    feedback: [
      {"name":"Mc_Wrong_Feed1","characterId":202,"depth":368,"matrix":[1,0,0,1,-141,-240],"frameCount":28,"kind":"wrong"},
      {"name":"Mc_Wrong_Feed2","characterId":214,"depth":377,"matrix":[1,0,0,1,-141,-26],"frameCount":29,"kind":"wrong"},
      {"name":"Mc_Wrong_Feed3","characterId":226,"depth":383,"matrix":[1,0,0,1,-141,160],"frameCount":28,"kind":"wrong"},
      {"name":"Mc_Right_Feed1","characterId":314,"depth":414,"matrix":[1,0,0,1,-6890,-955],"frameCount":33,"kind":"right"},
      {"name":"Mc_Right_Feed2","characterId":258,"depth":393,"matrix":[1,0,0,1,-489,-1675],"frameCount":25,"kind":"right"},
      {"name":"Mc_Right_Feed3","characterId":294,"depth":410,"matrix":[1,0,0,1,-418,-364],"frameCount":28,"kind":"right"},
      {"name":"Mc_Right_Feed4","characterId":266,"depth":405,"matrix":[1,0,0,1,-597,-864],"frameCount":27,"kind":"right"},
    ],
    drag: {solvedCount: 5, completion: 'main-after-solved', actors: [
      {name: "Src_1", characterId: 184, depth: 24,
        press: "sprite315_f238_Src_1_press", release: "sprite315_f238_Src_1_release_releaseOutside",
        pressFlags: 1024, releaseFlags: 6144, target: {"name":"Tar_1","characterId":181,"depth":18,"matrix":[0.90199,0,0,1.31999,-4118,-1345]},
        sourcePressSha256: "67e2aa95f2383afd14db2fefb4e7b251bccf7a94dd0155b3e5aac80a9a6961d6",
        sourceReleaseSha256: "d1d4ab2e3d771e50edc037349fb7d5570afeff8a0fdb625f16c24f1981dee5da"},
      {name: "Src_2", characterId: 185, depth: 27,
        press: "sprite315_f238_Src_2_press", release: "sprite315_f238_Src_2_release_releaseOutside",
        pressFlags: 1024, releaseFlags: 6144, target: {"name":"Tar_2","characterId":182,"depth":22,"matrix":[0.89999,0,0,1,-4126,64]},
        sourcePressSha256: "67e2aa95f2383afd14db2fefb4e7b251bccf7a94dd0155b3e5aac80a9a6961d6",
        sourceReleaseSha256: "d1d4ab2e3d771e50edc037349fb7d5570afeff8a0fdb625f16c24f1981dee5da"},
      {name: "Src_3", characterId: 186, depth: 30,
        press: "sprite315_f238_Src_3_press", release: "sprite315_f238_Src_3_release_releaseOutside",
        pressFlags: 1024, releaseFlags: 6144, target: {"name":"Tar_3","characterId":179,"depth":14,"matrix":[0.90181,0,0,0.94415,-4128,1270]},
        sourcePressSha256: "67e2aa95f2383afd14db2fefb4e7b251bccf7a94dd0155b3e5aac80a9a6961d6",
        sourceReleaseSha256: "d1d4ab2e3d771e50edc037349fb7d5570afeff8a0fdb625f16c24f1981dee5da"},
      {name: "Src_4", characterId: 188, depth: 33,
        press: "sprite315_f238_Src_4_press", release: "sprite315_f238_Src_4_release_releaseOutside",
        pressFlags: 1024, releaseFlags: 6144, target: {"name":"Tar_4","characterId":180,"depth":16,"matrix":[0.90213,0,0,0.8931,-4138,2402]},
        sourcePressSha256: "67e2aa95f2383afd14db2fefb4e7b251bccf7a94dd0155b3e5aac80a9a6961d6",
        sourceReleaseSha256: "d1d4ab2e3d771e50edc037349fb7d5570afeff8a0fdb625f16c24f1981dee5da"},
      {name: "Src_5", characterId: 189, depth: 36,
        press: "sprite315_f238_Src_5_press", release: "sprite315_f238_Src_5_release_releaseOutside",
        pressFlags: 1024, releaseFlags: 6144, target: {"name":"Tar_5","characterId":182,"depth":20,"matrix":[0.90219,0,0,0.89287,-4118,3477]},
        sourcePressSha256: "67e2aa95f2383afd14db2fefb4e7b251bccf7a94dd0155b3e5aac80a9a6961d6",
        sourceReleaseSha256: "d1d4ab2e3d771e50edc037349fb7d5570afeff8a0fdb625f16c24f1981dee5da"},
    ]},
  },
  {
    "animationId": "shared-alg001-l12-p014",
    "sourceSha256": "a33502cdd479ec67bfb923434b0b7db58a82a49f3da6b0fb84cf450684e5f31a",
    "sourceBytes": 230564,
    "dataSha256": "8fc791ba84e6ad3c27611e83be791004d745f62ee855dc9e004ec5eafacf6fb0",
    "main": {
      "name": "animation",
      "characterId": 203,
      "depth": 3,
      "matrix": [
        1,
        0,
        0,
        1,
        8248,
        5666
      ],
      "frameCount": 407,
      "questionFrame": 89
    },
    "shellQuizHold": true,
    "counterTiming": "source-close-increment-repeat",
    "helpMode": "source-absent",
    "answers": [
      {
        "name": "AnsBtn2",
        "characterId": 40,
        "depth": 83,
        "matrix": [
          2.05064,
          0,
          0,
          2.03773,
          -3588,
          -2806
        ],
        "script": "button40_release"
      },
      {
        "name": "AnsBtn1",
        "characterId": 41,
        "depth": 85,
        "matrix": [
          1,
          0,
          0,
          1,
          -3588,
          -2806
        ],
        "script": "button41_release"
      }
    ],
    "nmh": null,
    "helpPopup": null,
    "feedback": [
      {
        "name": "Mc_Right_Feed1",
        "characterId": 66,
        "depth": 87,
        "matrix": [
          1,
          0,
          0,
          1,
          -4926,
          -2639
        ],
        "frameCount": 27,
        "kind": "right"
      },
      {
        "name": "Mc_Right_Feed2",
        "characterId": 83,
        "depth": 96,
        "matrix": [
          1,
          0,
          0,
          1,
          -257,
          -879
        ],
        "frameCount": 28,
        "kind": "right"
      },
      {
        "name": "Mc_Right_Feed3",
        "characterId": 95,
        "depth": 106,
        "matrix": [
          1,
          0,
          0,
          1,
          -1756,
          -341
        ],
        "frameCount": 25,
        "kind": "right"
      },
      {
        "name": "Mc_Right_Feed4",
        "characterId": 109,
        "depth": 116,
        "matrix": [
          1,
          0,
          0,
          1,
          -247,
          -450
        ],
        "frameCount": 32,
        "kind": "right"
      },
      {
        "name": "Mc_Wrong_Feed3",
        "characterId": 135,
        "depth": 155,
        "matrix": [
          1,
          0,
          0,
          1,
          -247,
          -59
        ],
        "frameCount": 28,
        "kind": "wrong",
        "holdFrame": 21
      },
      {
        "name": "Mc_Wrong_Feed2",
        "characterId": 166,
        "depth": 166,
        "matrix": [
          1,
          0,
          0,
          1,
          -235,
          -437
        ],
        "frameCount": 28,
        "kind": "wrong",
        "holdFrame": 22
      },
      {
        "name": "Mc_Wrong_Feed1",
        "characterId": 181,
        "depth": 176,
        "matrix": [
          1,
          0,
          0,
          1,
          133,
          -345
        ],
        "frameCount": 29,
        "kind": "wrong",
        "holdFrame": 20
      }
    ]
  },
  {
    "animationId": "shared-geo001-l10-p014",
    "sourceSha256": "87fc1bb5ab8deb10fb287407285b79a43e50d3ff08a98d17385e5612ccf5330f",
    "sourceBytes": 920979,
    "dataSha256": "a2c67045fabebd140b225b28b2e1fc96153bae2bc7a3b8e6fd5e7bb36a1ca8ba",
    "main": {
      "name": "animation",
      "characterId": 204,
      "depth": 3,
      "matrix": [
        1,
        0,
        0,
        1,
        8248,
        5666
      ],
      "frameCount": 563,
      "questionFrame": 117
    },
    "shellQuizHold": true,
    "counterTiming": "source-close-increment-repeat",
    "helpMode": "source-absent",
    "answers": [
      {
        "name": "AnsBtn2",
        "characterId": 37,
        "depth": 65,
        "matrix": [
          2.05064,
          0,
          0,
          2.03773,
          -3588,
          -2806
        ],
        "script": "button37_release"
      },
      {
        "name": "AnsBtn1",
        "characterId": 38,
        "depth": 67,
        "matrix": [
          1,
          0,
          0,
          1,
          -3588,
          -2806
        ],
        "script": "button38_release"
      }
    ],
    "nmh": null,
    "helpPopup": null,
    "feedback": [
      {
        "name": "Mc_Right_Feed2",
        "characterId": 70,
        "depth": 69,
        "matrix": [
          1,
          0,
          0,
          1,
          -489,
          -1675
        ],
        "frameCount": 25,
        "kind": "right"
      },
      {
        "name": "Mc_Right_Feed4",
        "characterId": 78,
        "depth": 81,
        "matrix": [
          1,
          0,
          0,
          1,
          -597,
          -244
        ],
        "frameCount": 27,
        "kind": "right"
      },
      {
        "name": "Mc_Right_Feed3",
        "characterId": 106,
        "depth": 86,
        "matrix": [
          1,
          0,
          0,
          1,
          -418,
          -364
        ],
        "frameCount": 28,
        "kind": "right"
      },
      {
        "name": "Mc_Right_Feed1",
        "characterId": 127,
        "depth": 90,
        "matrix": [
          1,
          0,
          0,
          1,
          -490,
          -1155
        ],
        "frameCount": 33,
        "kind": "right"
      },
      {
        "name": "Mc_Wrong_Feed1",
        "characterId": 150,
        "depth": 108,
        "matrix": [
          1,
          0,
          0,
          1,
          -141,
          -240
        ],
        "frameCount": 28,
        "kind": "wrong",
        "holdFrame": 20
      },
      {
        "name": "Mc_Wrong_Feed2",
        "characterId": 164,
        "depth": 118,
        "matrix": [
          1,
          0,
          0,
          1,
          -141,
          -26
        ],
        "frameCount": 29,
        "kind": "wrong",
        "holdFrame": 20
      },
      {
        "name": "Mc_Wrong_Feed3",
        "characterId": 179,
        "depth": 124,
        "matrix": [
          1,
          0,
          0,
          1,
          -141,
          160
        ],
        "frameCount": 28,
        "kind": "wrong",
        "holdFrame": 21
      }
    ]
  },
  {
    "animationId": "shared-dat001-l02-p038",
    "sourceSha256": "d530ca0a5a4f4450098cd65dec5085b0ae87972d08a8a2d10c7e9402763c4376",
    "sourceBytes": 674203,
    "dataSha256": "6bb4f49c8985f3d9b8b6830e2a3b492ad15f300a92a3c3aff031d16433688888",
    "main": {
      "name": "animation",
      "characterId": 626,
      "depth": 2,
      "matrix": [
        1,
        0,
        0,
        1,
        8247,
        5666
      ],
      "frameCount": 293,
      "questionFrame": 55
    },
    "answers": [
      {
        "name": "AnsBtn1",
        "characterId": 411,
        "depth": 325,
        "matrix": [
          7.55594,
          0,
          0,
          5.28699,
          -3061,
          -2950
        ],
        "script": "button411_release"
      },
      {
        "name": "AnsBtn2",
        "characterId": 411,
        "depth": 327,
        "matrix": [
          7.53804,
          0,
          0,
          4.87419,
          -3031,
          550
        ],
        "script": "button411_release"
      },
      {
        "name": "AnsBtn3",
        "characterId": 411,
        "depth": 329,
        "matrix": [
          8.81741,
          0,
          0,
          5.11269,
          1757,
          -3130
        ],
        "script": "button411_release"
      },
      {
        "name": "AnsBtn4",
        "characterId": 412,
        "depth": 331,
        "matrix": [
          8.72874,
          0,
          0,
          5.12596,
          1799,
          216
        ],
        "script": "button412_release"
      }
    ],
    "nmh": {
      "name": "NMHBtn",
      "characterId": 165,
      "depth": 14,
      "matrix": [
        1,
        0,
        0,
        1,
        5076,
        -3675
      ]
    },
    "helpPopup": {
      "name": "Mc_Popup",
      "characterId": 435,
      "depth": 333,
      "matrix": [
        1,
        0,
        0,
        1,
        13059,
        -3291
      ]
    },
    "feedback": [
      {
        "name": "Mc_Wrong_Feed1",
        "characterId": 497,
        "depth": 378,
        "matrix": [
          1,
          0,
          0,
          1,
          -229,
          -443
        ],
        "kind": "wrong",
        "frameCount": 28,
        "holdFrame": 22
      },
      {
        "name": "Mc_Wrong_Feed2",
        "characterId": 451,
        "depth": 361,
        "matrix": [
          1,
          0,
          0,
          1,
          -241,
          -251
        ],
        "kind": "wrong",
        "frameCount": 29,
        "holdFrame": 20
      },
      {
        "name": "Mc_Wrong_Feed3",
        "characterId": 466,
        "depth": 367,
        "matrix": [
          1,
          0,
          0,
          1,
          -241,
          -65
        ],
        "kind": "wrong",
        "frameCount": 28,
        "holdFrame": 21
      },
      {
        "name": "Mc_Right_Feed1",
        "characterId": 613,
        "depth": 460,
        "matrix": [
          1,
          0,
          0,
          1,
          -242,
          -797
        ],
        "kind": "right",
        "frameCount": 33
      },
      {
        "name": "Mc_Right_Feed2",
        "characterId": 592,
        "depth": 421,
        "matrix": [
          1,
          0,
          0,
          1,
          -241,
          -457
        ],
        "kind": "right",
        "frameCount": 32
      },
      {
        "name": "Mc_Right_Feed3",
        "characterId": 578,
        "depth": 411,
        "matrix": [
          1,
          0,
          0,
          1,
          -250,
          -348
        ],
        "kind": "right",
        "frameCount": 25
      },
      {
        "name": "Mc_Right_Feed4",
        "characterId": 525,
        "depth": 388,
        "matrix": [
          1,
          0,
          0,
          1,
          -570,
          -346
        ],
        "kind": "right",
        "frameCount": 28
      }
    ]
  }
];
export const isSourceFeedbackSuccessor=(id:string,source:string)=>SOURCE_FEEDBACK_SUCCESSOR_BINDINGS.some(b=>b.animationId===id&&b.sourceSha256===source);
export const sourceFeedbackSuccessorBinding=(id:string,source:string,data:string)=>SOURCE_FEEDBACK_SUCCESSOR_BINDINGS.find(b=>b.animationId===id&&b.sourceSha256===source&&b.dataSha256===data)??null;
